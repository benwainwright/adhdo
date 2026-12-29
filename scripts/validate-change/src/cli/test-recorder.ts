import { afterAll } from 'bun:test';
import { plugin } from 'bun';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { transformSync } from '@babel/core';
import { createInstrumenter } from 'istanbul-lib-instrument';

const loaded = new Set<string>();
const output = process.env['UNIT_OUTPUT'];
const isMeasuring = process.env['UNIT_COVERAGE'] === '1';

function compile(source: string, file: string) {
  if (isMeasuring || !file.startsWith('packages/web/')) {
    return source;
  }
  return (
    transformSync(source, {
      filename: file,
      plugins: ['babel-plugin-react-compiler'],
      parserOpts: { plugins: ['typescript', 'jsx'] },
    })?.code ?? source
  );
}

plugin({
  name: 'unit-sources',
  setup(build) {
    build.onLoad({ filter: /\.tsx?$/ }, ({ path: filename }) => {
      const file = path.relative(process.cwd(), filename);
      if (!/^(packages|scripts)\//.test(file) || file.includes('/node_modules/')) {
        return;
      }
      loaded.add(file);
      if (!file.includes('/src/') || file.includes('.test.')) {
        return;
      }
      const source = compile(readFileSync(filename, 'utf8'), file);
      const instrumenter = createInstrumenter({
        esModules: true,
        parserPlugins: ['typescript', 'jsx', 'importAttributes'],
      });
      const contents = output === undefined ? source : instrumenter.instrumentSync(source, file);
      return { contents, loader: file.endsWith('tsx') ? 'tsx' : 'ts' };
    });
  },
});

afterAll(() => {
  if (output === undefined) {
    return;
  }

  const coverage: unknown = Reflect.get(globalThis, '__coverage__') ?? {};
  writeFileSync(output, JSON.stringify({ coverage, filesLoaded: [...loaded] }));
});
