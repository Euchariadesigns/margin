// Code-tidiness rules (ESLint), using Expo's recommended set.
// Run with: npx expo lint
// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', 'push-server/*'],
  },
]);
