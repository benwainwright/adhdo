import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { MainMenu } from './components/domain/navigation/MainMenu/MainMenu.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { InboxRoute } from './routes/InboxRoute.tsx';
import { SettingsRoute, type SettingsRouteProperties } from './routes/SettingsRoute.tsx';
import { FinishedTasksRoute, TasksRoute } from './routes/TasksRoute.tsx';
import { useInbox } from './useInbox.ts';

export function SignedInApp(session: SettingsRouteProperties) {
  const { state, retry, captured, notice, add, saveAgain } = useInbox();
  const capture = {
    captured,
    notice,
    add: (text: string) => void add(text),
    saveAgain: (item: Parameters<typeof saveAgain>[0]) => void saveAgain(item),
  };
  return (
    <BrowserRouter>
      <MainMenu />
      <Routes>
        <Route path="/" element={<HomePage capture={capture} />} />
        <Route
          path="/inbox"
          element={<InboxRoute capture={capture} state={state} retry={retry} />}
        />
        <Route path="/tasks" element={<TasksRoute />} />
        <Route path="/tasks/finished" element={<FinishedTasksRoute />} />
        <Route path="/settings" element={<SettingsRoute {...session} />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
