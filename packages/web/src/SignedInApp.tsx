import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { MainMenu } from './components/domain/navigation/MainMenu/MainMenu.tsx';
import { ProjectsProvider } from './ProjectsProvider.tsx';
import { HomeRoute } from './routes/HomeRoute.tsx';
import { InboxRoute } from './routes/InboxRoute.tsx';
import { ProjectsRoute } from './routes/ProjectsRoute.tsx';
import { ResponsibilitiesRoute } from './routes/ResponsibilitiesRoute.tsx';
import { SettingsRoute, type SettingsRouteProperties } from './routes/SettingsRoute.tsx';
import { FinishedTasksRoute, TasksRoute } from './routes/TasksRoute.tsx';
import { WeekRoute } from './routes/WeekRoute.tsx';
import { useInbox } from './useInbox.ts';
import { useMenuSession } from './useMenuSession.ts';

function AppRoutes(session: SettingsRouteProperties) {
  const { state, retry, captured, notice, add, saveAgain } = useInbox();
  const capture = {
    captured,
    notice,
    add: (text: string) => void add(text),
    saveAgain: (item: Parameters<typeof saveAgain>[0]) => void saveAgain(item),
  };
  const inbox = <InboxRoute capture={capture} state={state} retry={retry} />;
  const inboxCount = state.kind === 'ready' ? state.data.length : 0;
  return (
    <Routes>
      <Route path="/" element={<HomeRoute capture={capture} session={useMenuSession()} />} />
      <Route path="/week" element={<WeekRoute inboxCount={inboxCount} />} />
      <Route path="/inbox" element={inbox} />
      <Route path="/tasks" element={<TasksRoute />} />
      <Route path="/tasks/finished" element={<FinishedTasksRoute />} />
      <Route path="/projects" element={<ProjectsRoute />} />
      <Route path="/responsibilities" element={<ResponsibilitiesRoute />} />
      <Route path="/settings" element={<SettingsRoute {...session} />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  );
}

export function SignedInApp(session: SettingsRouteProperties) {
  return (
    <BrowserRouter>
      <ProjectsProvider>
        <MainMenu />
        <AppRoutes {...session} />
      </ProjectsProvider>
    </BrowserRouter>
  );
}
