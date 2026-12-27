import web from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
export default [
  ...web,
  ...ts,
  { ignores: [".next/**", ".tools/**", "test-results/**", "next-env.d.ts"] },
];
