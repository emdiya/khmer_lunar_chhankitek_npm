module.exports = {
  projects: [
    {
      displayName: 'javascript',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/tests/**/*.test.js'],
      transform: {},
    },
    {
      displayName: 'typescript',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/.test-build/**/*.test.js'],
      transform: {},
    },
  ],
}
