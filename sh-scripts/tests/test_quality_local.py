"""Local completion, provenance, scope isolation and live-refresh regressions."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import subprocess
import os
import shutil
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import quality_local as local
import quality_metrics as metrics
import quality_dashboard as dashboard
from serve_quality_dashboard import LiveSnapshot


def event():
    return {'schemaVersion': 1, 'run': {'id': 'owned-run-1', 'startedAt': '2026-12-10T00:00:00Z', 'commit': 'a'*40, 'branch': 'topic', 'dirty': True},
            'results': [{'layer': 'frontend', 'tool': 'jest@30.5.2', 'scope': 'b'*64, 'label': 'Jest selected 4 tests', 'passed': 2, 'failed': 1, 'skipped': 1, 'durationMs': 120}]}


def trx(outcome='Passed', counters='total="1" passed="1" failed="0"', extra=''):
    return f'''<TestRun id="test-run" xmlns="http://microsoft.com/schemas/VisualStudio/TeamTest/2010"><Times start="2026-12-10T00:00:00Z" finish="2026-12-10T00:00:02Z"/><Results><UnitTestResult testName="case one" outcome="{outcome}"/></Results><ResultSummary><Counters {counters}/></ResultSummary>{extra}</TestRun>'''


class LocalQualityTests(unittest.TestCase):
    def test_failed_execution_is_a_real_nonperfect_score_not_a_gap(self):
        r = local.event_records(event())['records'][0]
        self.assertAlmostEqual(r['value'], 200/3)
        self.assertTrue(r['series']['ref'].startswith('refs/local/'))
        self.assertEqual(r['series']['repository'], 'local/todo-solution')
        self.assertIn('modified', r['series']['scope'])
        self.assertNotIn('github.com', dashboard.run_link(r))
        self.assertIn('Jest pass rate', dashboard.render({'schemaVersion': 1, 'records': [r]}))

    def test_partial_setup_and_empty_runs_cannot_claim_perfect_scores(self):
        for overrides in [{'incomplete': True}, {'passed': 0, 'failed': 0, 'skipped': 4}, {'notRun': 1}]:
            e = event();e['results'][0].update(overrides)
            self.assertIsNone(local.event_records(e)['records'][0]['value'])

    def test_selection_isolation_and_idempotent_import(self):
        first = local.event_records(event());e = event();e['results'][0]['scope'] = 'c'*64
        second = local.event_records(e)
        self.assertEqual(len(metrics.merge(first, first)['records']), 1)
        self.assertEqual(len(metrics.summarize(metrics.merge(first, second))), 2)
        e = event();e['run']['id'] = 'another-run'
        self.assertEqual(metrics.summarize(metrics.merge(first, local.event_records(e)))[0]['runCount'], 2)

    def test_coverage_must_belong_to_invocation_and_instrumented_scope(self):
        e = event();self.assertEqual(len(local.event_records(e)['records']), 1)
        e['results'][0]['coverage'] = {'scope': 'files-a', 'lines': {'covered': 3, 'total': 4}, 'branches': {'covered': 1, 'total': 2}}
        records = local.event_records(e)['records']
        self.assertEqual([r['value'] for r in records[1:]], [75, 50])
        self.assertIn('instrumented files', records[1]['series']['scope'])
        self.assertNotEqual(records[0]['series']['suite'], records[1]['series']['suite'])

    def test_invalid_counts_are_rejected(self):
        e = event();e['results'][0]['passed'] = -1
        with self.assertRaises(ValueError): local.event_records(e)
        e = event();e['results'][0]['retryAttempts'] = 100
        with self.assertRaises(ValueError): local.event_records(e)

    def test_native_adapter_revision_is_unknown_and_not_current_head(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/'run.trx';p.write_text(trx())
            r = local.trx_records(p)['records'][0]
            self.assertEqual(r['value'], 100)
            self.assertEqual(r['run']['commit'], '0'*40)
            self.assertIn('unknown', r['series']['scope'])
            self.assertEqual(r['counts']['details']['durationMs'], 2000)

    def test_native_failed_and_skipped_counts_are_separate(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/'run.trx';p.write_text(trx('Failed', 'total="1" passed="0" failed="1"'))
            self.assertEqual(local.trx_records(p)['records'][0]['value'], 0)
            p.write_text(trx('NotExecuted', 'total="1" passed="0" failed="0"'))
            self.assertIsNone(local.trx_records(p)['records'][0]['value'])

    def test_native_partial_document_and_unsafe_xml_are_not_imported(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/'run.trx'
            for body in ['<TestRun>', '<!DOCTYPE TestRun [<!ENTITY x "secret">]>' + trx(), trx(counters='total="1" passed="4"')]:
                p.write_text(body)
                with self.assertRaises((ValueError, local.ET.ParseError)):local.trx_records(p)

    def test_attached_coverage_cannot_escape_run_directory(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/'run.trx';p.write_text(trx(extra='<UriAttachment><A href="../../coverage.cobertura.xml"/></UriAttachment>'))
            with self.assertRaisesRegex(ValueError, 'escapes'):local.trx_records(p)

    def test_live_snapshot_updates_without_restart_and_replay_does_not_reload(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);hist=root/'ci.json';site=root/'site';spool=root/'local'
            live=LiveSnapshot(hist, site, spool)
            # Avoid the real repository's TRX during this isolated collector test.
            with patch.object(local, 'collect', side_effect=lambda folder: (metrics.merge(*(metrics.load(p) for p in (folder/'records').glob('*.json'))), [])):
                first=live.update();self.assertEqual(live.update(), first)
                local.retain(local.event_records(event()), spool)
                second=live.update();self.assertNotEqual(first['revision'], second['revision'])
                self.assertEqual(live.update(), second)
                html=(site/'index.html').read_text();self.assertIn('data-live="true"', html);self.assertIn(second['revision'],html)
                self.assertIn("connect-src 'self'",html)
                (spool/'records'/'corrupt.json').write_text('{}')
                with self.assertRaises(ValueError):live.update()
                self.assertEqual((site/'index.html').read_text(),html)

    def test_collector_retains_completed_data_while_report_is_in_progress(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);spool=root/'artifacts/quality-dashboard/local';(spool/'events').mkdir(parents=True)
            (spool/'events'/'one.json').write_text(json.dumps(event()))
            a,issues=local.collect(spool,root);self.assertEqual(len(a['records']),1);self.assertFalse(issues)
            (spool/'events'/'one.json').write_text('{')
            b,issues=local.collect(spool,root);self.assertEqual(a,b);self.assertTrue(issues)

    def test_failed_mutation_run_is_retained_without_score(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict('os.environ', {}, clear=True):
            directory=Path(tmp)/'run';directory.mkdir();spool=Path(tmp)/'local'
            local.capture_mutation(directory,'frontend',1,spool)
            result=metrics.load(next((spool/'records').glob('*.json')))['records'][0]
            self.assertIsNone(result['value']);self.assertEqual(result['run']['conclusion'],'failure')

    def test_ci_cannot_accidentally_publish_into_local_mutation_spool(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict('os.environ', {'CI':'true'}):
            spool=Path(tmp)/'local';local.capture_mutation(Path(tmp),'backend',0,spool)
            self.assertFalse(spool.exists())

    def test_offline_exports_do_not_enable_network_polling(self):
        html=dashboard.render({'schemaVersion':1,'records':[]})
        self.assertIn('data-live="false"',html)
        self.assertNotIn("connect-src 'self'",html)

    def test_pinned_playwright_reporter_retries_and_discovery_do_not_create_fake_runs(self):
        root = Path(__file__).resolve().parents[2]
        source = r"""
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
const root = process.cwd(), events = [];
// Exercise local reporting independently of the parent runner's CI environment.
delete process.env.CI;
const helper = require.resolve('./sh-scripts/local_quality_report.cjs');
require.cache[helper] = { exports: { begin: () => ({id:'run', startedAt:'2026-12-10T00:00:00Z'}), hash: x => require('node:crypto').createHash('sha256').update(x).digest('hex'), publish: (run, results) => events.push(results) } };
const file = path.join(root,'tests-e2e/quality-reporter.ts');
const mod = new Module(file); mod.filename=file; mod.paths=Module._nodeModulePaths(path.dirname(file));
mod._compile(Module.stripTypeScriptTypes(fs.readFileSync(file,'utf8')).replace('export default class','module.exports = class'),file);
const Reporter=mod.exports, config={version:'1.55.1',metadata:{backend:'csharp'}};
const test={id:'case',repeatEachIndex:0,parent:{project:()=>({name:'ui-mobile',use:{viewport:{width:375}}})},expectedStatus:'passed',annotations:[],results:[{status:'failed'},{status:'passed'}],outcome:()=> 'flaky'};
const suite={allTests:()=>[test]};
let r=new Reporter({_mode:'list'});r.onBegin(config,suite);r.onEnd({status:'passed',duration:10});
if(events.length)throw Error('Discovery recorded a run');
r=new Reporter({_mode:'test'});r.onBegin(config,suite);r.onEnd({status:'passed',duration:10});
process.env.CI = 'true';
r=new Reporter({_mode:'test'});r.onBegin(config,suite);r.onEnd({status:'passed',duration:10});
if(events.length !== 1) throw Error('CI run leaked into local history');
process.stdout.write(JSON.stringify(events));
"""
        output = subprocess.check_output(['bash', str(root/'sh-scripts/with_node.sh'), 'node', '-e', source], cwd=root, text=True, stderr=subprocess.PIPE)
        event_result = json.loads(output)
        self.assertEqual(len(event_result), 1)
        result = event_result[0][0]
        self.assertEqual((result['passed'], result['flaky'], result['retryAttempts']), (1,1,1))
        self.assertIn('ui-mobile', result['label'])

    def test_remote_sync_is_read_only_and_stops_owned_child(self):
        from serve_quality_dashboard import RemoteSync
        with patch('serve_quality_dashboard.subprocess.Popen') as launch:
            child=launch.return_value;child.poll.return_value=None
            remote=RemoteSync(300);remote.tick();remote.tick()
            self.assertEqual(launch.call_count,1)
            self.assertNotIn('--persist',launch.call_args.args[0])
            remote.close();child.terminate.assert_called_once()

    def test_later_ci_sync_replaces_legacy_fallback_without_restart(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);legacy=root/'legacy.json';current=root/'ci.json'
            metrics.write(legacy,local.event_records(event()))
            live=LiveSnapshot(current,root/'site',fallback=legacy)
            first=live.update()
            e=event();e['run']['id']='ci-later';metrics.write(current,local.event_records(e))
            self.assertNotEqual(first['revision'],live.update()['revision'])

    def test_successful_mutation_retains_valid_counts_and_source_provenance(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict('os.environ', {}, clear=True):
            directory=Path(tmp)/'run';directory.mkdir();spool=Path(tmp)/'local'
            report=directory/'mutation-report.json'
            metrics.write(report,{'files':{'owned.js':{'mutants':[{'status':'Killed'},{'status':'Survived'}]}}})
            summary={'commit':'a'*40,'workingTreeDirty':True,'generatedAtUtc':'2026-12-10T00:00:00Z','layer':'frontend','toolVersion':'10.1.1','counts':{'Killed':1,'Survived':1},'reportSha256':metrics.digest(report),'scopeFingerprint':'b'*64}
            metrics.write(directory/'summary.json',summary)
            local.capture_mutation(directory,'frontend',0,spool)
            result=metrics.load(next((spool/'records').glob('*.json')))['records'][0]
            self.assertEqual(result['value'],50)
            self.assertEqual(result['provenance']['sourceFingerprint'],'b'*64)
            self.assertIn('LOCAL',result['series']['scope'])
            summary['reportSha256']='0'*64;metrics.write(directory/'summary.json',summary)
            with self.assertRaisesRegex(ValueError,'digest mismatch'):local.capture_mutation(directory,'frontend',0,spool)

    def test_native_coverage_is_imported_only_from_this_run_attachment(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);report=root/'coverage.cobertura.xml'
            report.write_text('<coverage lines-covered="3" lines-valid="4" branches-covered="1" branches-valid="2"/>')
            p=root/'run.trx';p.write_text(trx())
            self.assertEqual(len(local.trx_records(p)['records']),1)
            p.write_text(trx(extra='<UriAttachment><A href="coverage.cobertura.xml"/></UriAttachment>'))
            self.assertEqual([r['value'] for r in local.trx_records(p)['records']], [100,75,50])

    def test_vstest_deployment_coverage_wins_over_unrelated_flat_attachment(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            deployed = root / 'deploy' / 'In' / 'agent'
            deployed.mkdir(parents=True)
            flat = root / 'agent'
            flat.mkdir()
            (deployed / 'coverage.cobertura.xml').write_text(
                '<coverage lines-covered="3" lines-valid="4" branches-covered="1" branches-valid="2"/>')
            (flat / 'coverage.cobertura.xml').write_text(
                '<coverage lines-covered="4" lines-valid="4" branches-covered="2" branches-valid="2"/>')
            p = root / 'run.trx'
            attachment = r'<UriAttachment><A href="agent\coverage.cobertura.xml"/></UriAttachment>'
            p.write_text(trx(extra='<TestSettings><Deployment runDeploymentRoot="deploy"/></TestSettings>' + attachment))
            self.assertEqual([r['value'] for r in local.trx_records(p)['records']], [100, 75, 50])

            p.write_text(trx(extra='<TestSettings><Deployment runDeploymentRoot="../outside"/></TestSettings>' + attachment))
            with self.assertRaisesRegex(ValueError, 'deployment escapes'):
                local.trx_records(p)

    def test_mutation_shell_preserves_test_failure_even_when_capture_fails(self):
        repo=Path(__file__).resolve().parents[2]
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);scripts=root/'sh-scripts';scripts.mkdir();tools=root/'tools';tools.mkdir()
            (root/'todo-backend/tests/TodoBackend.Tests').mkdir(parents=True)
            shutil.copy(repo/'sh-scripts/run_backend_mutation_tests.sh',scripts)
            (scripts/'quality_local.py').write_text('raise SystemExit(9)')
            (tools/'dotnet').write_text('#!/bin/sh\nexit 7\n');(tools/'dotnet').chmod(0o755)
            result=subprocess.run(['bash',str(scripts/'run_backend_mutation_tests.sh')],env={**os.environ,'PATH':str(tools)+os.pathsep+os.environ['PATH']},capture_output=True)
            self.assertEqual(result.returncode,7)


if __name__ == '__main__':unittest.main()
