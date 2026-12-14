import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'max-lines': ['error', 150],
      complexity: ['error', 8],
    },
  },
  {
    // Legacy files that predate the budgets. The multi-contest rewrite deletes them.
    // Do not add files here.
    files: ['src/hooks.ts', 'src/ratings.ts', 'src/submissions.ts', 'src/components/Header.tsx'],
    rules: { 'max-lines': 'off', complexity: 'off' },
  },
])
