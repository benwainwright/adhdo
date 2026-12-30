import { NavLink } from 'react-router';
import styles from './MainMenu.module.css';

const PLACES = [
  { to: '/', label: 'Home' },
  { to: '/week', label: 'Week' },
  { to: '/inbox', label: 'Inbox' },
  { to: '/tasks', label: 'Tasks' },
  { to: '/projects', label: 'Projects' },
  { to: '/responsibilities', label: 'Responsibilities' },
  { to: '/settings', label: 'Settings' },
];

export function MainMenu() {
  return (
    <nav aria-label="Main" className={styles['menu']}>
      <ul className={styles['links']}>
        {PLACES.map(({ to, label }) => (
          <li key={to}>
            <NavLink end={to === '/'} to={to} className={() => styles['link']}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
