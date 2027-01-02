import { isInboxWaiting, type Clock } from '@starter/core';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Notice } from '#src/components/core/Notice/Notice.tsx';
import { AppFrame } from '#src/components/domain/navigation/AppFrame/AppFrame.tsx';
import { Capture } from '#src/components/features/inbox/Capture/Capture.tsx';
import { useMenuSession } from '#src/data/home/useMenuSession.ts';
import { useWelcome } from '#src/data/home/useWelcome.ts';
import { useInbox } from '#src/data/inbox/useInbox.ts';
import { useSharedCapture } from '#src/data/inbox/useSharedCapture.ts';
import { useDetailsActions, type DetailsActions } from '#src/data/useDetailsActions.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { HomeRoute } from '#src/routes/HomeRoute.tsx';
import { InboxRoute } from '#src/routes/InboxRoute.tsx';
import { EditProjectRoute, NewProjectRoute } from '#src/routes/ProjectRoute.tsx';
import { ProjectsRoute } from '#src/routes/ProjectsRoute.tsx';
import { ResponsibilitiesRoute } from '#src/routes/ResponsibilitiesRoute.tsx';
import { SettingsRoute, type SettingsRouteProperties } from '#src/routes/SettingsRoute.tsx';
import { EditTaskRoute, NewTaskRoute } from '#src/routes/TaskRoute.tsx';
import { FinishedTasksRoute, TasksRoute } from '#src/routes/TasksRoute.tsx';
import { WeekRoute } from '#src/routes/WeekRoute.tsx';
import { ProjectsProvider } from './ProjectsProvider.tsx';
import { WorkloadProvider } from './WorkloadProvider.tsx';

type Inbox = ReturnType<typeof useInbox>;

const toCapture = ({ captured, notice, add, saveAgain }: Inbox) => ({
  captured,
  notice,
  add: (text: string) => void add(text),
  saveAgain: (item: Parameters<typeof saveAgain>[0]) => void saveAgain(item),
});

function countInbox({ state }: Inbox, clock: Clock) {
  const items = state.kind === 'ready' ? state.data : [];
  const isWaiting = isInboxWaiting(items.at(-1)?.createdAt ?? null, clock);
  return { all: items.length, waiting: isWaiting ? items.length : 0 };
}

const createDetailsRoutes = (actions: DetailsActions) => (
  <>
    <Route path="/tasks/new" element={<NewTaskRoute actions={actions} />} />
    <Route path="/tasks/:id" element={<EditTaskRoute actions={actions} />} />
    <Route path="/projects/new" element={<NewProjectRoute actions={actions} />} />
    <Route path="/projects/:id" element={<EditProjectRoute actions={actions} />} />
  </>
);

function AppRoutes(account: SettingsRouteProperties) {
  const items = useInbox();
  const start = useSharedCapture();
  const clock = useClock();
  const welcome = useWelcome(clock);
  const { notice, actions } = useDetailsActions();
  const count = countInbox(items, clock);
  const home = { welcome, session: useMenuSession(), inboxCount: count.waiting };
  const week = { inboxCount: count.all, isReturning: welcome.isWelcoming };
  return (
    <>
      <Routes>
        <Route element={<WorkloadProvider />}>
          <Route path="/" element={<HomeRoute {...home} />} />
          <Route path="/week" element={<WeekRoute {...week} />} />
          <Route path="/tasks" element={<TasksRoute />} />
          <Route path="/projects" element={<ProjectsRoute />} />
        </Route>
        <Route path="/inbox" element={<InboxRoute state={items.state} retry={items.retry} />} />
        {createDetailsRoutes(actions)}
        <Route path="/tasks/finished" element={<FinishedTasksRoute />} />
        <Route path="/responsibilities" element={<ResponsibilitiesRoute />} />
        <Route path="/settings" element={<SettingsRoute {...account} />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
      <Notice {...notice} />
      <Capture {...toCapture(items)} start={start} />
    </>
  );
}

export function SignedInApp(account: SettingsRouteProperties) {
  return (
    <BrowserRouter>
      <ProjectsProvider>
        <AppFrame>
          <AppRoutes {...account} />
        </AppFrame>
      </ProjectsProvider>
    </BrowserRouter>
  );
}
