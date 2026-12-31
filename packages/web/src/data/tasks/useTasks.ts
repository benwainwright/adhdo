import { taskList } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';

async function loadOpen() {
  const response = await client.api.tasks.$get();
  return taskList.parse(await response.json()).tasks;
}

async function loadFinished() {
  const response = await client.api.tasks.finished.$get();
  return taskList.parse(await response.json()).tasks;
}

export function useTasks() {
  const open = useQuery({ queryKey: ['tasks'], queryFn: loadOpen });
  return { state: toLoadable(open), retry: () => void open.refetch() };
}

export function useFinishedTasks() {
  const finished = useQuery({ queryKey: ['finished-tasks'], queryFn: loadFinished });
  return { state: toLoadable(finished), retry: () => void finished.refetch() };
}
