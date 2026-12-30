import {
  CalendarDays,
  FolderKanban,
  House,
  Inbox,
  ListChecks,
  RefreshCw,
  Settings,
} from 'lucide-react';

export const MAIN_PLACES = [
  { to: '/', label: 'Home', icon: House },
  { to: '/week', label: 'Week', icon: CalendarDays },
  { to: '/inbox', label: 'Inbox', icon: Inbox },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
];

export const OTHER_PLACES = [
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/responsibilities', label: 'Responsibilities', icon: RefreshCw },
  { to: '/settings', label: 'Settings', icon: Settings },
];
