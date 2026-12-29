import { defineConfig, globalIgnores } from 'eslint/config';
import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';
export default defineConfig([
  ...next,
  ...typescript,
  // Third-party Three.js distribution, kept intact alongside its license.
  globalIgnores(['.next/**', 'next-env.d.ts', 'content/exports/**', 'public/tour/assets/three.min.js']),
]);
