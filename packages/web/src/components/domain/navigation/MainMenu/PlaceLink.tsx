import type { LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router';
import styles from './MainMenu.module.css';

interface PlaceLinkProperties {
  readonly to: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly onVisit: () => void;
}

export function PlaceLink({ to, label, icon: Icon, onVisit }: PlaceLinkProperties) {
  return (
    <li>
      <NavLink end={to === '/'} to={to} className={() => styles['link']} onClick={onVisit}>
        <Icon />
        {label}
      </NavLink>
    </li>
  );
}
