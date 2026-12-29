import { readdirSync } from 'node:fs';
import path from 'node:path';

const CORE = 'components/core/';
const DOMAIN = 'components/domain/';
const FEATURES = 'components/features/';

const FEATURE_FOLDERS = readdirSync(
  path.join(import.meta.dirname, 'packages/web/src', FEATURES),
).map((name) => `${FEATURES}${name}/`);

export const COMPONENT_LAYERS = [
  {
    folder: CORE,
    refused: {
      regex: `^#src/(?!components/core/|lib/)`,
      message:
        'Core components import only each other and #src/lib. Pass what is needed in as a prop, or move the component to components/domain.',
    },
  },
  {
    folder: DOMAIN,
    refused: {
      regex: `^#src/${FEATURES}`,
      message:
        'Several features share this component, so it can’t depend on one of them. Move what it needs to its subject in components/domain.',
    },
  },
  ...FEATURE_FOLDERS.map((folder) => ({
    folder,
    refused: {
      regex: `^#src/${FEATURES}(?!${folder.slice(FEATURES.length)})`,
      message:
        'A feature doesn’t import from another one. Move what both need to its subject in components/domain.',
    },
  })),
];

const GENERAL_HELPERS = {
  name: '@starter/core',
  allowImportNames: ['hasText'],
  message:
    'Core components use only the general helpers from @starter/core. One that needs application logic belongs in components/domain.',
};

export const SHARED_PIECES = [
  {
    names: ['Button'],
    use: 'Button from #src/components/core/Button.tsx',
    homes: ['components/core/Button.tsx'],
  },
];

export const refusedIn = (home) =>
  COMPONENT_LAYERS.filter(({ folder }) => home.startsWith(folder)).map(({ refused }) => refused);

export const namesOnlyFor = (home) => (home.startsWith(CORE) ? [GENERAL_HELPERS] : []);
