import { z } from 'zod';

const MEMORY_KEY = 'menu';

const finishedItem = z.object({ id: z.string(), minutes: z.number() });

const menuMemory = z.object({
  on: z.string(),
  total: z.int().nullable(),
  askedFor: z.string().nullable(),
  checkInId: z.string(),
  ids: z.array(z.string()).readonly(),
  finished: z.array(finishedItem).readonly(),
});

export type MenuMemory = Readonly<z.infer<typeof menuMemory>>;
export type FinishedItem = MenuMemory['finished'][number];
export type MenuMoment = Pick<MenuMemory, 'on' | 'checkInId'>;

export const NOTHING_REMEMBERED: MenuMemory = {
  on: '',
  total: null,
  askedFor: null,
  checkInId: '',
  ids: [],
  finished: [],
};

export function readMenuMemory() {
  const saved: unknown = JSON.parse(localStorage.getItem(MEMORY_KEY) ?? 'null');
  return menuMemory.safeParse(saved).data ?? NOTHING_REMEMBERED;
}

export function saveMenuMemory(memory: MenuMemory) {
  localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
}
