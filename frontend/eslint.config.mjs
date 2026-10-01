import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import js from "@eslint/js";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsparser from "@typescript-eslint/parser";
import unusedImports from "eslint-plugin-unused-imports";
import importPlugin from "eslint-plugin-import";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import nextPlugin from "@next/eslint-plugin-next";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// FlatCompat allows us to use legacy configs with the new flat config format
const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // ============================================================
  // BASE JAVASCRIPT RECOMMENDED RULES
  // ============================================================
  // ESLint's core recommended rules for JavaScript
  js.configs.recommended,

  // ============================================================
  // NEXT.JS CONFIGURATIONS
  // ============================================================
  // Next.js Core Web Vitals: Performance-focused rules for Next.js apps
  // Next.js TypeScript: TypeScript-specific rules for Next.js
  ...compat.extends("next/core-web-vitals", "next/typescript"),

  // ============================================================
  // FILE PATTERN MATCHING
  // ============================================================
  {
    // Apply these configs to all TypeScript and JavaScript files
    files: ["**/*.{js,mjs,cjs,ts,tsx}"],

    // ============================================================
    // LANGUAGE OPTIONS
    // ============================================================
    languageOptions: {
      // Use TypeScript parser to understand TS syntax
      parser: tsparser,
      parserOptions: {
        ecmaVersion: "latest", // Use latest ECMAScript features
        sourceType: "module", // Use ES modules (import/export)
        ecmaFeatures: {
          jsx: true, // Enable JSX parsing
        },
      },
      // Define global variables that are always available
      globals: {
        React: "readonly", // React is available globally
        JSX: "readonly", // JSX types are available
        NodeJS: "readonly", // NodeJS types are available
      },
    },

    // ============================================================
    // PLUGINS
    // ============================================================
    plugins: {
      "@next/next": nextPlugin,
      "@typescript-eslint": tseslint, // TypeScript-specific rules
      "unused-imports": unusedImports, // Detect and remove unused imports
      import: importPlugin, // Import/export organization rules
      "jsx-a11y": jsxA11y, // Accessibility rules for JSX
      react: react, // React-specific rules
      "react-hooks": reactHooks, // React Hooks rules
    },

    // ============================================================
    // REACT SETTINGS
    // ============================================================
    settings: {
      react: {
        version: "detect", // Automatically detect React version
      },
    },

    // ============================================================
    // RULES CONFIGURATION
    // ============================================================
    rules: {
      // ========== Code Style Rules ==========
      // Enforce maximum line length to improve readability
      "max-len": [
        "warn",
        {
          code: 100, // Maximum 100 characters per line
          tabWidth: 2, // Count tabs as 2 spaces
          ignoreUrls: true, // Allow long URLs
          ignoreStrings: true, // Allow long strings
          ignoreTemplateLiterals: true, // Allow long template literals
          ignoreRegExpLiterals: true, // Allow long regex patterns
          ignoreComments: true, // Allow long comments
        },
      ],

      // ========== TypeScript Rules ==========
      // Prevent usage of 'any' type - forces explicit typing
      "@typescript-eslint/no-explicit-any": "warn",

      // Allow unused variables if they start with underscore (e.g., _unused)
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_", // Ignore function args starting with _
          varsIgnorePattern: "^_", // Ignore variables starting with _
          caughtErrorsIgnorePattern: "^_", // Ignore caught errors starting with _
        },
      ],

      // Require explicit return types on functions (improves type safety)
      "@typescript-eslint/explicit-function-return-type": "off", // Disabled for flexibility

      // Require explicit accessibility modifiers (public, private, protected)
      "@typescript-eslint/explicit-module-boundary-types": "off", // Disabled for flexibility

      // Prefer 'interface' over 'type' for object types (consistency)
      "@typescript-eslint/consistent-type-definitions": ["warn", "interface"],

      // ========== Unused Imports Rules ==========
      // Detect unused imports and variables
      "unused-imports/no-unused-imports": "warn",
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],

      // ========== Import Organization Rules ==========
      // Ensure imports are ordered consistently
      "import/order": [
        "warn",
        {
          groups: [
            "builtin", // Node.js built-in modules (fs, path, etc.)
            "external", // npm packages
            "internal", // Your own modules with @ alias
            ["parent", "sibling"], // Relative imports (../, ./)
            "index", // index files
            "object", // Object imports
            "type", // TypeScript type imports
          ],
          pathGroups: [
            {
              pattern: "react", // React should always be first
              group: "builtin",
              position: "before",
            },
            {
              pattern: "@/**", // Your @ alias imports
              group: "internal",
              position: "after",
            },
          ],
          pathGroupsExcludedImportTypes: ["react"],
          "newlines-between": "always", // No blank lines between import groups
          alphabetize: {
            order: "asc", // Sort alphabetically
            caseInsensitive: true,
          },
        },
      ],

      // Prevent duplicate imports from the same module
      "import/no-duplicates": "warn",

      // ========== React Rules ==========
      // Ensure React is in scope when using JSX (not needed in React 19 with new JSX transform)
      "react/react-in-jsx-scope": "off",

      // Prevent missing 'key' prop in iterators/arrays
      "react/jsx-key": "error",

      // Prevent unused prop-types
      "react/no-unused-prop-types": "warn",

      // Enforce self-closing tags when there are no children
      "react/self-closing-comp": "warn",

      // Prevent usage of dangerous JSX properties
      "react/no-danger": "warn",

      // Prefer function components over class components
      "react/prefer-stateless-function": "warn",

      // ========== React Hooks Rules ==========
      // Enforce Rules of Hooks (dependencies, calling hooks at top level)
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // ========== Accessibility Rules ==========
      // Enforce alt text on images
      "jsx-a11y/alt-text": "warn",

      // Ensure anchor tags are valid
      "jsx-a11y/anchor-is-valid": "warn",

      // Require onClick to have keyboard equivalent
      "jsx-a11y/click-events-have-key-events": "off",

      // ========== General JavaScript Rules ==========
      // Prevent console.log in production code
      "no-console": [
        "warn",
        {
          allow: ["warn", "error"], // Allow console.warn and console.error
        },
      ],

      // Prevent debugger statements in production
      "no-debugger": "warn",

      // Prefer const over let when variable is not reassigned
      "prefer-const": "warn",

      // Disallow var, use let or const instead
      "no-var": "error",

      // Require === and !== instead of == and !=
      eqeqeq: ["warn", "always"],

      // Disallow multiple empty lines
      "no-multiple-empty-lines": ["warn", { max: 1, maxEOF: 0 }],

      // Require curly braces for all control statements
      curly: ["warn", "all"],

      // Disallow trailing spaces at the end of lines
      "no-trailing-spaces": "warn",
    },
  },

  // ============================================================
  // IGNORED FILES AND DIRECTORIES
  // ============================================================
  {
    ignores: [
      ".next/**", // Next.js build output
      "out/**", // Next.js export output
      "node_modules/**", // Dependencies
      "public/**", // Static files
      ".git/**", // Git directory
      "dist/**", // Distribution files
      "build/**", // Build output
      "*.config.js", // Config files
      "*.config.mjs", // Config files
      "*.config.ts", // Config files
      "coverage/**", // Test coverage reports
      ".eslintrc.js", // Legacy ESLint config
      "postcss.config.js", // PostCSS config
      "tailwind.config.js", // Tailwind config
      "tailwind.config.ts", // Tailwind config
    ],
  },
];

export default eslintConfig;
