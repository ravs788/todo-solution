const base = require('./jest.mutation.config.cjs');

module.exports = {
  ...base,
  testMatch: [
    ...base.testMatch,
    '<rootDir>/src/hooks/__tests__/useKeyboardShortcuts.test.js'
  ]
};
