import { expect, test } from 'bun:test';
import { findRelevantTests } from './find-relevant-tests.ts';

const WEB_PROJECTS_TEST = 'packages/web/test/ProjectsPage.test.tsx';
const API_PROJECTS_TEST = 'packages/api/test/project-routes.test.ts';
const CORE_PROJECTS_TEST = 'packages/core/src/projects.test.ts';
const WEB_APP_TEST = 'packages/web/test/App.test.tsx';
const API_APP_TEST = 'packages/api/test/app.test.ts';

const paths = [
  WEB_PROJECTS_TEST,
  API_PROJECTS_TEST,
  CORE_PROJECTS_TEST,
  WEB_APP_TEST,
  API_APP_TEST,
  'packages/web/src/format.test.ts',
];

const importers = new Map(
  Object.entries({
    'packages/web/src/pages/ProjectsPage.tsx': ['packages/web/src/App.tsx'],
    'packages/web/src/App.tsx': ['packages/web/test/harness.tsx'],
    'packages/web/test/harness.tsx': [WEB_PROJECTS_TEST, WEB_APP_TEST],
    'packages/web/src/Preview.tsx': [
      'packages/web/src/pages/ProjectsPage.tsx',
      'packages/web/test/harness.tsx',
      WEB_APP_TEST,
    ],
    'packages/web/src/Everywhere.tsx': [
      'ProjectsPage',
      'InboxPage',
      'UsersPage',
      'SettingsPage',
    ].map((name) => `packages/web/src/${name}.tsx`),
    'packages/web/src/Frame.tsx': ['packages/web/src/App.tsx'],
    'packages/core/src/lonely.ts': [CORE_PROJECTS_TEST, WEB_PROJECTS_TEST],
  }).map(([file, from]) => [file, new Set(from)]),
);

const findTests = (...changed: string[]) => findRelevantTests(changed, { paths, importers });

test('a page runs its feature’s tests in its own package', () => {
  expect(findTests('packages/web/src/pages/ProjectsPage.tsx')).toEqual({
    unitTests: [WEB_PROJECTS_TEST],
    isShared: false,
  });
});

test('something in the core runs its feature’s tests everywhere', () => {
  expect(findTests('packages/core/src/projects.ts').unitTests).toEqual([
    API_PROJECTS_TEST,
    CORE_PROJECTS_TEST,
    WEB_PROJECTS_TEST,
  ]);
});

test('a file not named after a feature takes the features of what uses it, and the tests that import it', () => {
  expect(findTests('packages/web/src/Preview.tsx')).toEqual({
    unitTests: [WEB_APP_TEST, WEB_PROJECTS_TEST],
    isShared: false,
  });
});

test.each([
  'packages/web/src/Everywhere.tsx',
  'packages/web/src/Frame.tsx',
  'packages/web/src/App.tsx',
])('%s, used across the app, runs its closest tests', (changed) => {
  expect(findTests(changed)).toEqual({ unitTests: [WEB_APP_TEST], isShared: true });
});

test('a setting for every package runs the tests of both apps', () => {
  expect(findTests('package.json')).toEqual({
    unitTests: [API_APP_TEST, WEB_APP_TEST],
    isShared: true,
  });
});

test('a feature with no tests of its own in the package runs the whole app’s', () => {
  expect(findTests('packages/api/src/people.ts')).toEqual({
    unitTests: [API_APP_TEST],
    isShared: false,
  });
});

test('a file nothing uses when it runs has only the tests that import it', () => {
  expect(findTests('packages/core/src/lonely.ts')).toEqual({
    unitTests: [CORE_PROJECTS_TEST],
    isShared: false,
  });
  expect(findTests('packages/core/src/types.ts')).toEqual({ unitTests: [], isShared: false });
});

test('a changed test runs itself, unless it was deleted', () => {
  expect(findTests(WEB_PROJECTS_TEST, 'packages/web/test/gone.test.ts')).toEqual({
    unitTests: [WEB_PROJECTS_TEST],
    isShared: false,
  });
});

test('a test helper runs the tests that use it', () => {
  expect(findTests('packages/web/test/harness.tsx')).toEqual({
    unitTests: [WEB_APP_TEST, WEB_PROJECTS_TEST],
    isShared: false,
  });
});

test('a test helper nothing uses runs nothing', () => {
  expect(findTests('packages/web/test/unused.ts')).toEqual({ unitTests: [], isShared: false });
});

test('documents and end-to-end tests have no unit tests', () => {
  expect(
    findTests('README.md', 'e2e/projects.spec.ts', 'e2e/pages/projects.ts', 'playwright.config.ts'),
  ).toEqual({
    unitTests: [],
    isShared: false,
  });
});
