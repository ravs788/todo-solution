import type { Reporter, FullConfig, FullResult, Suite } from '@playwright/test/reporter';
const journal = require('../sh-scripts/local_quality_report.cjs');

// Config reporters also run for Test Explorer's test-server runs. No network or Git writes.
export default class LocalQualityReporter implements Reporter {
  private options: { _mode?: string };
  constructor(options: { _mode?: string } = {}) { this.options = options; }
  private run: any;
  private config!: FullConfig;
  private suite!: Suite;
  private setupError = false;
  printsToStdio() { return false; }
  onBegin(config: FullConfig, suite: Suite) {
    this.config = config; this.suite = suite;
    if (!process.env.CI && (this.options._mode || 'test') === 'test') this.run = journal.begin();
  }
  onError() { this.setupError = true; }
  onEnd(result: FullResult) {
    if (!this.run) return;
    this.run.conclusion = result.status === 'passed' ? 'success' : result.status === 'interrupted' ? 'cancelled' : 'failure';
    const groups = new Map<string, any[]>();
    for (const test of this.suite.allTests()) {
      const project = test.parent.project()!.name;
      groups.set(project, [...(groups.get(project) || []), test]);
    }
    const results = [...groups].map(([project, tests]) => {
      const counts = { passed: 0, failed: 0, skipped: 0, flaky: 0, expectedFailed: 0, timedOut: 0, interrupted: 0, unexpectedPassed: 0, notRun: 0, attempts: 0, retryAttempts: 0 };
      for (const test of tests) {
        const attempts = test.results;
        const last = attempts.at(-1);
        counts.attempts += attempts.length; counts.retryAttempts += Math.max(0, attempts.length - 1);
        if (test.outcome() === 'flaky') counts.flaky++;
        if (!last || (last.status === 'skipped' && !test.annotations.some((a: any) => ['skip', 'fixme'].includes(a.type)))) counts.notRun++;
        else if (last.status === 'skipped') counts.skipped++;
        else if (last.status === 'interrupted') counts.interrupted++;
        else if (last.status === test.expectedStatus) {
          if (last.status === 'passed') counts.passed++; else counts.expectedFailed++;
        } else {
          counts.failed++;
          if (last.status === 'timedOut') counts.timedOut++;
          if (last.status === 'passed') counts.unexpectedPassed++;
        }
      }
      return { layer: project === 'api' ? 'api' : 'ui', tool: `@playwright/test@${this.config.version}`,
        scope: journal.hash(JSON.stringify({ project, tests: tests.map(t => t.id).sort(), repeat: tests.map(t => t.repeatEachIndex), shard: this.config.shard, use: tests[0]?.parent.project()?.use, backend: this.config.metadata?.backend, api: process.env.E2E_API_BASE_URL || 'default', app: process.env.E2E_BASE_URL || 'default' })),
        label: `Playwright ${project}; selected ${tests.length} cases`, ...counts,
        durationMs: result.duration, incomplete: this.setupError || result.status === 'interrupted' || result.status === 'timedout' };
    });
    if (!results.length) results.push({ layer: 'ui', tool: `@playwright/test@${this.config.version}`, scope: journal.hash('setup-error'), label: 'Playwright setup; no test cases', passed: 0, failed: 0, skipped: 0, durationMs: result.duration, incomplete: true } as any);
    journal.publish(this.run, results);
  }
}
