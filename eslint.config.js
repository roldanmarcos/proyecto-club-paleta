import js from "@eslint/js";
import globals from "globals";
import pluginReact from "eslint-plugin-react";
import { defineConfig } from "eslint/config";
import vitestPlugin from "eslint-plugin-vitest";

export default defineConfig([
  pluginReact.configs.flat.recommended,
  vitestPlugin.configs.recommended,
  { files: ["**/*.{js,mjs,cjs,jsx}"], 
    plugins: { js }, 
    extends: ["js/recommended"], 
    languageOptions: { 
      globals: { 
        ...globals.browser,
        describe: "readonly",
        test: "readonly",
        expect: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        vi: "readonly" }
    },
    rules: {
      "indent": ["error", 2],                 
      "quotes": ["error", "double"],          
      "no-unused-vars": "error",              
      "no-mixed-spaces-and-tabs": "error",    
      "semi": ["error", "always"],
      "react/prop-types": "off",            
      "react/react-in-jsx-scope": "off"             
    } 
  },
]);
