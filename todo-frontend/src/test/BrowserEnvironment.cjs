const { default: BaseJSDOMEnvironment } = require('@jest/environment-jsdom-abstract');
const jsdom = require('jsdom');

// Capture Node 24's real Web APIs outside the jsdom realm; suites still mock
// requests explicitly. This restores CRA's fetch availability without a new polyfill.
const webApis = Object.fromEntries(
  ['fetch', 'Headers', 'Request', 'Response', 'TextEncoder', 'TextDecoder'].map(name => [name, globalThis[name]])
);
module.exports = class BrowserEnvironment extends BaseJSDOMEnvironment {
  constructor(config, context) {
    super(config, context, jsdom);
  }

  async setup() {
    await super.setup();
    Object.assign(this.global, webApis);
  }
};
