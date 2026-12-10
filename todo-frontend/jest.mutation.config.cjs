const base = require('./jest.config');

module.exports = {
  ...base,
  testMatch: ['<rootDir>/src/hooks/__tests__/useCompletionGuard.test.js'],
  testEnvironment: require.resolve('./src/test/MutationEnvironment.cjs'),
  collectCoverage: false,
  reporters: ['default'],
  maxWorkers: 1
};
