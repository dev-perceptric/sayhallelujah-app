// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

/** The typescript-patterns hook reads these directives; this stub lets ESLint accept them. */
const tsPatterns = {
  rules: { 'no-magic-numbers': { meta: { schema: [] }, create: () => ({}) } },
};

module.exports = defineConfig([
  expoConfig,
  {
    plugins: { 'ts-patterns': tsPatterns },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
  },
  {
    ignores: ['dist/*'],
  },
]);
