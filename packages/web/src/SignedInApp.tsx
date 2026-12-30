import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppFrame } from './components/domain/navigation/AppFrame/AppFrame.tsx';
import { ProjectsProvider } from './ProjectsProvider.tsx';
import { HomeRoute } from './routes/HomeRoute.tsx';
import { InboxRoute } from './routes/InboxRoute.tsx';
import { ProjectsRoute } from './routes/ProjectsRoute.tsx';
import { ResponsibilitiesRoute } from './routes/ResponsibilitiesRoute.tsx';
import { SettingsRoute, type SettingsRouteProperties } from './routes/SettingsRoute.tsx';
import { FinishedTasksRoute, TasksRoute } from './routes/TasksRoute.tsx';
import { WeekRoute } from './routes/WeekRoute.tsx';
import { useClock } from './useClock.ts';
import { useInbox } from './useInbox.ts';
import { useMenuSession } from './useMenuSession.ts';
import { useWelcome } from './useWelcome.ts';

function AppRoutes(account: SettingsRouteProperties) {
  const { state, retry, captured, notice, add, saveAgain } = useInbox();
  const capture = {
    captured,
    notice,
    add: (text: string) => void add(text),
    saveAgain: (item: Parameters<typeof saveAgain>[0]) => void saveAgain(item),
  };
  const welcome = useWelcome(useClock());
  const home = { capture, welcome, session: useMenuSession() };
  const inbox = <InboxRoute capture={capture} state={state} retry={retry} />;
  const inboxCount = state.kind === 'ready' ? state.data.length : 0;
  const week = <WeekRoute inboxCount={inboxCount} isReturning={welcome.isWelcoming} />;
  return (
    <Routes>
      <Route path="/" element={<HomeRoute {...home} />} />
      <Route path="/week" element={week} />
      <Route path="/inbox" element={inbox} />
      <Route path="/tasks" element={<TasksRoute />} />
      <Route path="/tasks/finished" element={<FinishedTasksRoute />} />
      <Route path="/projects" element={<ProjectsRoute />} />
      <Route path="/responsibilities" element={<ResponsibilitiesRoute />} />
      <Route path="/settings" element={<SettingsRoute {...account} />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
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
