module.exports = {
  roots: ['<rootDir>/src'],
  testMatch: ['**/?(*.)+(spec|test).[jt]s?(x)'],
  transform: { '^.+\\.[jt]sx?$': ['babel-jest', { configFile: require.resolve('./babel.jest.config.cjs') }] },
  testEnvironment: '<rootDir>/src/test/BrowserEnvironment.cjs',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: { '\\.(css|less|scss|sass)$': '<rootDir>/src/test/styleMock.js' },
  resetMocks: true,
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/test/**', '!src/setupTests.js'],
  coverageReporters: ['text', 'lcov', 'cobertura', 'json-summary'],
  reporters: ['default', ['jest-junit', {
    outputDirectory: './test-results',
    outputName: 'junit.xml',
    addFileAttribute: 'true',
    reportTestSuiteErrors: 'true'
  }]]
};
