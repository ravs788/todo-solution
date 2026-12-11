"""Visible metric comparisons must respect gaps, scopes and real precision."""
import copy
from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import quality_metrics as metrics
import quality_dashboard as dashboard
import quality_local as local


def coverage(run_id, covered, total=100, profile='change-fixture', status='valid'):
    value=covered/total*100 if status=='valid' else None
    return {'schemaVersion':1,'series':{'repository':'local/todo-solution','ref':'refs/local/change-fixture','environment':'synthetic','profile':profile,'metric':'line','layer':'frontend','suite':'change-fixture','tool':'fixture','scope':'Synthetic change-indicator fixture'},
            'run':{'id':str(run_id),'attempt':1,'workflow':'fixture','startedAt':f'2026-12-10T00:{run_id:02d}:00Z','commit':'a'*40,'conclusion':'success' if status=='valid' else 'failure'},
            'status':status,'reason':None if status=='valid' else 'Report unavailable','counts':{'covered':covered,'total':total} if status=='valid' else None,
            'value':value,'provenance':{'reportSha256':'b'*64}}


def summary(*records):return metrics.summarize({'schemaVersion':1,'records':list(records)})[0]


class CardLayoutTests(unittest.TestCase):
    def test_card_alerts_and_grouped_sections(self):
        fresh=coverage(1,80);fresh['run']['startedAt']='2999-01-01T00:00:00Z'
        html=dashboard.card(summary(fresh),0)
        self.assertNotIn('class="alert"',html);self.assertIn('local branch change-fixture · synthetic',html)
        old=coverage(1,80);old['run']['startedAt']='2020-01-01T00:00:00Z'
        self.assertIn('Source snapshot is stale;',dashboard.card(summary(old),0))
        expired=copy.deepcopy(fresh);expired['provenance']['artifactExpiresAt']='2020-01-02T00:00:00Z'
        html=dashboard.card(summary(expired),0)
        self.assertIn('Source artifact expired; historical score retained',html);self.assertNotIn('snapshot is stale',html)
        branch=coverage(2,70);branch['series']['metric']='branch'
        grouped=dashboard.grouped_cards([summary(fresh),summary(branch)])
        self.assertIn('<a href="#group-coverage">Code coverage <span>2</span></a>',grouped)
        self.assertIn('class="metric-row span-2"',grouped);self.assertNotIn('group-mutation',grouped)
        self.assertLess(grouped.index('data-metric="line"'),grouped.index('data-metric="branch"'),'Line precedes branch coverage')


class MetricChangeTests(unittest.TestCase):
    def test_reference_scope_does_not_carry_the_r82_target(self):
        full = coverage(1, 64, profile='backend-coverage-v1')
        hand_authored = coverage(1, 94, profile='backend-coverage-hand-authored-v1')
        for record in (full, hand_authored):
            record['series'].update(layer='backend', metric='branch')
        self.assertIn('Reference scope', dashboard.target_indicator(full))
        self.assertNotIn('Target unmet', dashboard.target_indicator(full))
        self.assertIn('data-target="met"', dashboard.target_indicator(hand_authored))

    def test_strict_targets_use_unrounded_counts_and_protect_against_stale_scores(self):
        self.assertIn('data-target="unmet"', dashboard.target_indicator(coverage(1, 80)))
        self.assertIn('data-target="met"', dashboard.target_indicator(coverage(1, 800001, 1000000)))
        mutation = coverage(1, 18, 20)
        mutation['series']['metric'] = 'mutation'
        self.assertIn('Target unmet · &gt;90%', dashboard.target_indicator(mutation))
        html = dashboard.card(summary(coverage(1, 90), coverage(2, 0, status='unavailable')), 0)
        self.assertIn('data-target="unavailable"', html)
        self.assertIn('90.00%', html)

    def test_increase_and_decrease_have_text_direction_and_before_after_scores(self):
        for start,end,direction,label in [(80,85,'increased','↑ Increased'),(85,80,'decreased','↓ Decreased')]:
            data=summary(coverage(1,start),coverage(2,end))
            state,text=dashboard.metric_change(data)
            self.assertEqual(state,direction);self.assertIn(label,text);self.assertIn('5.00 pp',text)
            self.assertIn(f'{start:.2f}% → {end:.2f}%',text)
            html=dashboard.card(data,0);self.assertIn(f'data-change="{direction}"',html)

    def test_same_percentage_with_different_samples_is_not_called_improved(self):
        state,text=dashboard.metric_change(summary(coverage(1,80),coverage(2,160,200)))
        self.assertEqual(state,'counts');self.assertIn('80/100 → 160/200',text)
        state,text=dashboard.metric_change(summary(coverage(1,80),coverage(2,80)))
        self.assertEqual(state,'unchanged');self.assertIn('Unchanged',text)

    def test_baseline_has_no_fabricated_comparison(self):
        self.assertEqual(dashboard.metric_change(summary(coverage(1,80)))[0],'baseline')

    def test_latest_gap_never_highlights_an_older_improvement_as_current(self):
        data=summary(coverage(1,70),coverage(2,90),coverage(3,0,status='unavailable'))
        state,text=dashboard.metric_change(data)
        self.assertEqual(state,'unavailable');self.assertNotIn('Increased',text)

    def test_previous_valid_sample_outside_five_rows_is_still_compared(self):
        data=summary(coverage(1,70),*[coverage(n,0,status='unavailable') for n in range(2,8)],coverage(8,80))
        self.assertEqual(len(data['recent']),5)
        self.assertEqual(dashboard.metric_change(data)[0],'increased')
        self.assertIn('70.00% → 80.00%',dashboard.metric_change(data)[1])

    def test_small_real_change_is_not_rounded_to_zero(self):
        state,text=dashboard.metric_change(summary(coverage(1,800000,1000000),coverage(2,800001,1000000)))
        self.assertEqual(state,'increased');self.assertIn('<0.01 pp',text)
        self.assertIn('&lt;0.01',dashboard.card(summary(coverage(1,800000,1000000),coverage(2,800001,1000000)),0))

    def test_execution_numbers_show_previous_values_even_if_pass_rate_is_unchanged(self):
        def execution(id,passed,duration):
            return local.event_records({'schemaVersion':1,'run':{'id':id,'startedAt':'2026-12-10T00:00:00Z','commit':'a'*40},'results':[{'layer':'api','tool':'fixture','scope':'selection','label':'Selected fixture','passed':passed,'failed':0,'skipped':1,'durationMs':duration}]})['records'][0]
        before,after=execution('first',2,1200),execution('next',3,1500)
        html=dashboard.execution_summary(after,before)
        self.assertIn('number-changed',html);self.assertIn('was 2',html);self.assertIn('was 1.2s',html)
        self.assertNotIn('was 1</small>',html)  # Unchanged skip count must not flash.
        after['status']='unavailable'
        self.assertNotIn('was 2',dashboard.execution_summary(after,before))


if __name__=='__main__':unittest.main()
