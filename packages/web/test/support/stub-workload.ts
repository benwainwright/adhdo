import { CLEANING, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { PLAN } from '#stories/sample-week.ts';
import { stubApi } from './stub-api.ts';

export const WORKLOAD = {
  tasks: [PASSPORT],
  projects: [SHELVES],
  responsibilities: [CLEANING],
  plan: PLAN,
  fullDays: [],
};

export function stubWorkloadWithoutPlan() {
  const api = stubApi({
    'GET /api/tasks': [{ tasks: [PASSPORT] }],
    'GET /api/projects': [{ projects: [SHELVES] }],
    'GET /api/responsibilities': [{ responsibilities: [CLEANING] }],
  });
  return {
    ...api,
    answerPlan: () => {
      api.answer('GET /api/plans/latest', [{ plan: PLAN }]);
    },
  };
}
