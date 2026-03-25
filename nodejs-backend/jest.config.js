module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  testTimeout: 30000,
  verbose: true,
  collectCoverageFrom: [
    'app/**/*.js',
    '!app/streaming/logGenerator.js',
    '!app/streaming/simulated_logs.txt',
  ],
};
