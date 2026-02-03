import globals from "globals";
import js from "@eslint/js";

export default [
    js.configs.recommended,
    {
        files: ["eslint.config.mjs"],
        languageOptions: {
            sourceType: "module"
        }
    },
    {
        files: [
            "**/scripts/**/*.js",
            "**/tests/**/*.js",
            "**/migrations/**/*.js",
            "**/debug_*.js",
            "**/inspect_*.js",
            "**/check_*.js",
            "**/simulate_*.js",
            "server.js",
            "config/db.js"
        ],
        rules: {
            "no-console": "off",
            "no-process-exit": "off"
        }
    },
    {
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "commonjs",
            globals: {
                ...globals.node,
                ...globals.jest,
                ...globals.es2021
            }
        },
        rules: {
            // Security & Code Quality Rules (inherited from root config)
            "no-console": ["warn", { "allow": ["warn", "error"] }],
            "no-eval": "error",
            "no-implied-eval": "error",
            "no-new-func": "error",
            "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
            "prefer-const": "error",
            "no-var": "error",

            // Backend specific overrides
            "no-process-env": "off"
        }
    },
    {
        ignores: ["node_modules/", "coverage/", "dist/", "eslint.config.mjs"]
    }
];
