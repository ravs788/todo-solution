const { mixinJestEnvironment } = require('@stryker-mutator/jest-runner');
const BrowserEnvironment = require('./BrowserEnvironment.cjs');

module.exports = mixinJestEnvironment(BrowserEnvironment);
