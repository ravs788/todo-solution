module.exports = {
  devServer: (configFunction) => {
    return (proxy, allowedHost) => {
      const config = configFunction(proxy, allowedHost);
      config.allowedHosts = ['.localhost', 'localhost', '127.0.0.1'];
      if (process.env.REACT_APP_API_BASE_URL && Array.isArray(config.proxy)) {
        config.proxy = config.proxy.map((entry) => ({
          ...entry,
          target: process.env.REACT_APP_API_BASE_URL,
        }));
      }
      return config;
    };
  },
  jest: function (config) {
    config.collectCoverageFrom = ["src/**/*.{js,jsx}", "!src/test/**", "!src/setupTests.js"];
    config.coverageReporters = ["text", "lcov", "cobertura", "json-summary"];
    config.reporters = [
      "default",
      [
        "jest-junit",
        {
          "outputDirectory": "./test-results",
          "outputName": "junit.xml"
        }
      ]
    ];
    return config;
  },
};
