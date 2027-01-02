export interface FeatureArea {
  name: string;
  phrases: string[];
}

export const FEATURE_AREAS: FeatureArea[] = [
  { name: 'welcome', phrases: ['welcome', 'message', 'engagement'] },
  { name: 'home', phrases: ['home', 'today', 'check in', 'suggestion', 'candidate'] },
  { name: 'week', phrases: ['week', 'plan', 'proposal', 'review', 'progress check', 'wrap up'] },
  { name: 'projects', phrases: ['project'] },
  { name: 'responsibilities', phrases: ['responsibility', 'completion'] },
  { name: 'inbox', phrases: ['inbox', 'capture', 'note'] },
  {
    name: 'tasks',
    phrases: [
      'task',
      'deadline',
      'defer',
      'obstacle',
      'backlog',
      'stuck',
      'second look',
      'allowed days',
      'score',
      'dependency',
    ],
  },
  {
    name: 'users',
    phrases: ['user', 'people', 'auth', 'password', 'login', 'account', 'session', 'sign in'],
  },
  { name: 'reminders', phrases: ['reminder', 'notification', 'push', 'quiet hours', 'snooze'] },
  { name: 'calendar', phrases: ['calendar', 'availability', 'commitment', 'free time'] },
  { name: 'keys', phrases: ['access key', 'mcp', 'assistant'] },
  { name: 'settings', phrases: ['settings', 'preferences'] },
];
