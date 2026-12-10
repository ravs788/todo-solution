import path from 'node:path';

const output = process.env.MUTATION_REPORT_DIR || path.resolve('reports/mutation');
export default {
  mutate: ['src/hooks/useCompletionGuard.js'],
  testRunner: 'jest',
  jest: { projectType: 'custom', configFile: 'jest.mutation.config.cjs' },
  coverageAnalysis: 'perTest',
  concurrency: 1,
  reporters: ['clear-text', 'html', 'json'],
  htmlReporter: { fileName: path.join(output, 'mutation-report.html') },
  jsonReporter: { fileName: path.join(output, 'mutation-report.json') },
  // Scores are advisory during the compatibility pilot; errors still fail.
  thresholds: { high: 80, low: 60, break: 0 },
  allowEmpty: false,
  incremental: false,
  inPlace: false,
  ignorePatterns: ['build/**', 'coverage/**', 'test-results/**', 'reports/**']
};
