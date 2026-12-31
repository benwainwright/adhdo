import {
  describeResponsibilityState,
  type NewResponsibility,
  type Responsibility,
  type ResponsibilityChange,
} from '@starter/core';
import type { QueryClient } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import type { Outcome, Run } from '#src/data/useCommands.ts';
import { formatDay } from '#src/lib/format.ts';

const path = client.api.responsibilities;

function describeDone(change: ResponsibilityChange) {
  switch (change.kind) {
    case 'pause': {
      return 'Paused. It won’t be suggested until you resume it.';
    }
    case 'resume': {
      return 'Back in your responsibilities.';
    }
    case 'archive': {
      return 'Deleted. It’s at the bottom of the page if you want it back.';
    }
    case 'defer': {
      return change.until === null
        ? 'Back in your responsibilities.'
        : `No problem. It’ll be back on ${formatDay(change.until)}.`;
    }
  }
}

function findReverse({ status, deferredUntil }: Responsibility): ResponsibilityChange {
  if (status === 'active') {
    return { kind: 'defer', until: deferredUntil };
  }
  return { kind: status === 'paused' ? 'pause' : 'archive' };
}

const updateCached = (cache: QueryClient, changed: Responsibility) =>
  cache.setQueryData<Responsibility[]>(['responsibilities'], (all) =>
    all?.map((other) => (other.id === changed.id ? changed : other)),
  );

export type ResponsibilityFormDetails = Omit<NewResponsibility, 'id'>;

const createUpdate = (run: Run) => {
  const update = async (
    responsibility: Responsibility,
    change: ResponsibilityChange,
  ): Promise<Outcome> =>
    run({
      send: () => path[':id'].changes.$post({ param: { id: responsibility.id }, json: change }),
      done: describeDone(change),
      undo: () => void update(responsibility, findReverse(responsibility)),
      expect: (cache) => {
        updateCached(cache, { ...responsibility, ...describeResponsibilityState(change) });
      },
    });
  return update;
};

const createComplete = (run: Run) => (responsibility: Responsibility, today: string) => {
  const parameter = { id: responsibility.id, completionId: crypto.randomUUID() };
  const completion = path[':id'].completions[':completionId'];
  return run({
    send: () => completion.$put({ param: parameter, json: { on: today } }),
    done: 'Done. Nice one.',
    undo: () =>
      void run({
        send: () => completion.$delete({ param: parameter }),
        done: 'Not done after all.',
      }),
    expect: (cache) => {
      updateCached(cache, { ...responsibility, lastDoneOn: today, deferredUntil: null });
    },
  });
};

export const createResponsibilityActions = (run: Run) => ({
  update: createUpdate(run),
  complete: createComplete(run),
  save: (responsibility: Responsibility, details: ResponsibilityFormDetails) =>
    run({
      send: () => path[':id'].$put({ param: { id: responsibility.id }, json: details }),
      done: 'Saved.',
      expect: (cache) => {
        updateCached(cache, { ...responsibility, ...details });
      },
    }),
  add: (details: ResponsibilityFormDetails) =>
    run({
      send: (findId) => path.$post({ json: { ...details, id: findId(details) } }),
      done: 'Added to your responsibilities.',
    }),
});

export type ResponsibilityActions = Omit<ReturnType<typeof createResponsibilityActions>, 'add'>;
