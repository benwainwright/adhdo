import { useLocation, useNavigate } from 'react-router';
import type { Outcome } from '#src/data/useCommands.ts';

const FIRST_VISIT = 'default';

export function useLeavePage(fallback: string) {
  const openPage = useNavigate();
  const { key } = useLocation();
  const leave = () => {
    void (key === FIRST_VISIT ? openPage(fallback, { replace: true }) : openPage(-1));
  };
  return {
    leave,
    leaveOnceSaved: async (saving: Promise<Outcome>) => {
      if ((await saving) === 'saved') {
        leave();
      }
    },
  };
}
