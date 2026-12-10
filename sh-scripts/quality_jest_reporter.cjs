const { begin, publish, hash } = require('./local_quality_report.cjs');
const path = require('node:path');
const coverageLib = require(require.resolve('istanbul-lib-coverage', { paths: [path.resolve(__dirname, '../todo-frontend')] }));
module.exports = class LocalQualityReporter {
  onRunStart() { this.run = begin(); this.coverage = coverageLib.createCoverageMap({}); }
  onTestResult(_test, result) { if (result.coverage) this.coverage.merge(result.coverage); }
  onRunComplete(_contexts, result) {
    if (!this.run || process.env.CI) return;
    const tests = result.testResults.flatMap(file => file.testResults.map(test => ({
      id: `${file.testFilePath}\0${test.fullName}`, status: test.status
    })));
    const count = status => tests.filter(test => test.status === status).length;
    const passed = count('passed'), failed = count('failed'), skipped = count('pending') + count('todo') + count('disabled');
    const scope = hash(JSON.stringify(tests.map(test => test.id).sort()));
    this.run.conclusion = result.wasInterrupted ? 'cancelled' : result.numFailedTests || result.numRuntimeErrorTestSuites ? 'failure' : 'success';
    const coverage = this.coverage.files().length ? this.coverage.getCoverageSummary().toJSON() : null;
    const version = require(require.resolve('jest/package.json', { paths: [path.resolve(__dirname, '../todo-frontend')] })).version;
    publish(this.run, [{ layer: 'frontend', tool: `jest@${version}`, scope, label: `Jest selected ${tests.length} tests`,
      passed, failed, skipped, notRun: tests.length - passed - failed - skipped,
      durationMs: Math.max(0, Date.now() - Date.parse(this.run.startedAt)),
      incomplete: result.wasInterrupted || result.numRuntimeErrorTestSuites > 0 || tests.length === 0,
      coverage: coverage ? { lines: coverage.lines, branches: coverage.branches, scope: hash(JSON.stringify(this.coverage.files().sort())) } : null }]);
  }
};
