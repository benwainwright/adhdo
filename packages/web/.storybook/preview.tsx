import type { Preview } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { Theme } from '#src/app/Theme.tsx';
import '#src/styles.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  decorators: [
    (Story) => (
      <Theme>
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      </Theme>
    ),
  ],
};
export default preview;
