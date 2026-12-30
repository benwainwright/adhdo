import { describe, expect, test } from 'bun:test';
import { summariseUnits } from './summarise-units.ts';

const WHOLE = { part: 1, total: 1 };
const PASSED = { test: 'packages/core/test/dates.test.ts', output: '\n 12 pass\n 0 fail\n' };
const MIXED = {
  test: 'packages/web/test/App.test.tsx',
  output: [
    '(pass) App > opens [2.00ms]',
    '(fail) App > closes [1.25ms]',
    '',
    ' 3 pass',
    ' 1 skip',
    ' 1 fail',
    'Ran 5 tests across 1 file. [2.98s]',
  ].join('\n'),
};

describe('the count of unit tests', () => {
  test('adds up the tests in every file', () => {
    const summary = summariseUnits([PASSED, MIXED], WHOLE);
    expect(summary).toContain('## Unit tests\n');
    expect(summary).toContain('| Total | Passed | Failed | Skipped | Files |');
    expect(summary).toContain('| 17 | 15 | 1 | 1 | 2 |');
  });

  test('names the tests that failed', () => {
    const summary = summariseUnits([PASSED, MIXED], WHOLE);
    expect(summary).toContain('### Failed\n\n- packages/web/test/App.test.tsx › App > closes\n');
    expect(summariseUnits([PASSED], WHOLE)).not.toContain('###');
  });

  test('says when a file stopped before its tests were counted', () => {
    const broken = { test: 'broken.test.ts', output: ' 0 pass\n 1 fail\n 1 error\n' };
    const summary = summariseUnits([broken, { test: 'silent.test.ts', output: '' }], WHOLE);
    expect(summary).toContain(
      '### Stopped before finishing\n\n- broken.test.ts\n- silent.test.ts\n',
    );
  });

  test('says which machine it counts when there are several', () => {
    expect(summariseUnits([PASSED], { part: 2, total: 3 })).toContain('## Unit tests (2 of 3)\n');
  });
});
