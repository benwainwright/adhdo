import { Link } from 'react-router';
import styles from './LinkButton.module.css';

interface LinkButtonProperties {
  readonly to: string;
  readonly label: string;
}

export function LinkButton({ to, label }: LinkButtonProperties) {
  return (
    <Link to={to} className={styles['link']}>
      {label}
    </Link>
  );
}
