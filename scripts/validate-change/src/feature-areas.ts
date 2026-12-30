export interface FeatureArea {
  name: string;
  phrases: string[];
}

export const FEATURE_AREAS: FeatureArea[] = [
  { name: 'welcome', phrases: ['welcome', 'greeting', 'home', 'message'] },
  { name: 'inbox', phrases: ['inbox', 'capture', 'note'] },
  { name: 'tasks', phrases: ['task', 'deadline', 'defer', 'backlog'] },
  { name: 'rules', phrases: ['rule', 'automation', 'matching'] },
  { name: 'categories', phrases: ['category'] },
  { name: 'search', phrases: ['core src query', 'core test query', 'search'] },
  {
    name: 'users',
    phrases: ['user', 'people', 'auth', 'password', 'login', 'account', 'session', 'sign in'],
  },
  { name: 'scenarios', phrases: ['scenario'] },
  { name: 'settings', phrases: ['settings', 'preferences'] },
];
