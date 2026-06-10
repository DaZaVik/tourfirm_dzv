import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Стандартный паттерн загрузки данных (setLoading(true) + fetch внутри useEffect)
      // корректен; новое правило v7 ругает его как микро-оптимизацию — отключаем.
      'react-hooks/set-state-in-effect': 'off',
      // Контексты намеренно экспортируют провайдер вместе с хуком (useAuth/useToast).
      // Правило важно только для HMR в dev и не влияет на сборку.
      'react-refresh/only-export-components': 'off',
    },
  },
])
