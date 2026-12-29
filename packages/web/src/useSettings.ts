import { settings } from '@starter/core';
import { useEffect, useState } from 'react';

import { client } from './client.ts';

const defaults = { heading: 'Home' };

async function loadSettings() {
  const response = await client.api.settings.$get();
  return response.ok ? settings.parse(await response.json()) : defaults;
}

export function useSettings() {
  const [current, setCurrent] = useState<typeof defaults>();
  useEffect(() => {
    void loadSettings()
      .then(setCurrent)
      .catch(() => {
        setCurrent(defaults);
      });
  }, []);
  return current;
}
