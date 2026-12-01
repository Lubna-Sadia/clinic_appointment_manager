module.exports = {
  testEnvironment: 'node',
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
  coverageReporters: ['text', 'text-summary', 'lcov'],
  coverageThreshold: {
    global: { lines: 80, functions: 80 },
  },
};

//server.js is excluded because it only starts the server. 
//The threshold makes the run fail if coverage drops under 80%