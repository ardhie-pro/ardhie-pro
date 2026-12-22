import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

export async function bundleJoglo() {
  const {outputFiles} = await build({
    entryPoints: [fileURLToPath(new URL('../src/joglo.ts', import.meta.url))],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    write: false,
  });
  return outputFiles[0].text;
}
