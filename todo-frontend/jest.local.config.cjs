// Local reporting overlay; CI's reviewed producer configuration stays unchanged.
const base = require('./jest.config.js');
module.exports = { ...base, reporters: [...base.reporters, require.resolve('../sh-scripts/quality_jest_reporter.cjs')] };
