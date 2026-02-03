import js from "@eslint/js";
import globals from "globals";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";

export default [
    js.configs.recommended,
    {
        files: ["**/*.{js,jsx,mjs,cjs}"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: {
                ...globals.browser,
                ...globals.es2021
            },
            parserOptions: {
                ecmaFeatures: {
                    jsx: true
                }
            }
        },
        plugins: {
            react: reactPlugin,
            "react-hooks": reactHooksPlugin
        },
        settings: {
            react: {
                version: "detect"
            }
        },
        rules: {
            // Inheritance from root config (re-applied manually as flat config doesn't support 'extends' for local files in the same way)
            "no-console": ["warn", { "allow": ["warn", "error"] }],
            "no-eval": "error",
            "no-implied-eval": "error",
            "no-new-func": "error",
            "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
            "prefer-const": "error",
            "no-var": "error",

            // React plugin rules
            ...reactPlugin.configs.recommended.rules,
            "react/react-in-jsx-scope": "off",
            "react/prop-types": "off",

            // React hooks rules
            ...reactHooksPlugin.configs.recommended.rules
        }
    },
    {
        ignores: ["dist/", "build/", "node_modules/", "coverage/"]
    }
];
