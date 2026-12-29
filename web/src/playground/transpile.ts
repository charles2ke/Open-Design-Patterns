import { transform } from 'sucrase';

/** Strips types so the browser can run the code. It does not report type errors. */
export function transpileTypeScript(code: string): string {
  return transform(code, { transforms: ['typescript'], disableESTransforms: true }).code;
}
