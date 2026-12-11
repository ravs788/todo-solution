import path from 'node:path';
import baseline from './stryker.config.mjs';

const output = process.env.MUTATION_REPORT_DIR || path.resolve('../artifacts/mutation/frontend-history');

export default {
  ...baseline,
  mutate: [...baseline.mutate, 'src/hooks/useKeyboardShortcuts.js'],
  jest: { ...baseline.jest, configFile: 'jest.history-mutation.config.cjs' },
  htmlReporter: { fileName: path.join(output, 'mutation-report.html') },
  jsonReporter: { fileName: path.join(output, 'mutation-report.json') }
};
