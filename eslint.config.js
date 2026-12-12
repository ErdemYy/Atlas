import js from '@eslint/js';
import ts from 'typescript-eslint';
import globals from 'globals';
export default ts.config({ignores:['dist/**','node_modules/**','graphify-out/**','.qa/**','References/**','docs/**','public/**','test-results/**']},js.configs.recommended,...ts.configs.recommended,{files:['**/*.{js,mjs,ts,tsx}'],languageOptions:{globals:{...globals.browser,...globals.node}}});
