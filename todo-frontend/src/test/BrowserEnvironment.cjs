const { TestEnvironment } = require('jest-environment-jsdom');

// Capture Node 24's real Web APIs outside the jsdom realm; suites still mock
// requests explicitly. This restores CRA's fetch availability without a new polyfill.
const webApis = Object.fromEntries(
  ['fetch', 'Headers', 'Request', 'Response', 'TextEncoder', 'TextDecoder'].map(name => [name, globalThis[name]])
);
module.exports = class BrowserEnvironment extends TestEnvironment {
  async setup() {
    await super.setup();
    Object.assign(this.global, webApis);
  }
};
