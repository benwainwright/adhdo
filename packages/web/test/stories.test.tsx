import { readdirSync } from 'node:fs';
import path from 'node:path';
import { composeStories, type Meta, type StoryObj } from '@storybook/react-vite';
import { render } from '@testing-library/react';
import { describe, expect, test, vi } from 'bun:test';
import preview from '#storybook/preview.tsx';

type StoryFile = { default: Meta } & Record<string, StoryObj>;

const PACKAGE = path.join(import.meta.dirname, '..');

const inText = (first: string, second: string) => first.localeCompare(second);

const isGroup = (name: string) => /^[a-z]/.test(name);

function namesIn(folder: string, ending: string): string[] {
  const entries = readdirSync(path.join(PACKAGE, folder), { withFileTypes: true });
  const folders = entries.filter((entry) => entry.isDirectory()).map(({ name }) => name);
  const files = entries
    .map(({ name }) => name)
    .filter((name) => name.endsWith(ending) && !isGroup(name));
  return [
    ...files.map((name) => name.slice(0, -ending.length)),
    ...folders.filter((name) => !isGroup(name)),
    ...folders
      .filter((name) => isGroup(name))
      .flatMap((group) => namesIn(`${folder}/${group}`, ending).map((name) => `${group}/${name}`)),
  ];
}

const files = import.meta.glob<StoryFile>('../stories/**/*.stories.tsx', { eager: true });

const stories = Object.entries(files).flatMap(([file, exported]) =>
  Object.entries(composeStories(exported, preview)).map(([name, Story]) => ({
    name: `${file.replace('../stories/', '').replace('.stories.tsx', '')}, ${name}`,
    Story,
  })),
);

describe('Storybook', () => {
  test.each(['components', 'pages'])(
    'has a story for everything in src/%s, in a folder that matches its own',
    (kind) => {
      expect(namesIn(`stories/${kind}`, '.stories.tsx').toSorted(inText)).toEqual(
        namesIn(`src/${kind}`, '.tsx').toSorted(inText),
      );
    },
  );

  test.each(stories)('draws $name without network access', ({ Story }) => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const { container } = render(<Story />);
    expect(container).not.toBeEmptyDOMElement();
    expect(fetch).not.toHaveBeenCalled();
  });
});
