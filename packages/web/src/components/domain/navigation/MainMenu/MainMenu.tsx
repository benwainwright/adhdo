import { useId } from 'react';
import styles from './MainMenu.module.css';
import { MoreButton } from './MoreButton.tsx';
import { PlaceLink } from './PlaceLink.tsx';
import { MAIN_PLACES, OTHER_PLACES } from './places.ts';
import { useMoreMenu } from './useMoreMenu.ts';

const OTHER_PATHS = OTHER_PLACES.map(({ to }) => to);

export function MainMenu() {
  const { menu, leave, ...more } = useMoreMenu(OTHER_PATHS);
  const id = useId();
  return (
    <nav ref={menu} aria-label="Main" className={styles['menu']}>
      <p className={styles['brand']}>
        <img src="/icons/icon.svg" alt="" width={28} height={28} />
        ADHDo
      </p>
      <ul className={styles['links']}>
        {MAIN_PLACES.map((place) => (
          <PlaceLink key={place.to} {...place} onVisit={leave} />
        ))}
        <MoreButton {...more} controls={id} />
      </ul>
      <ul id={id} className={more.isOpen ? styles['others'] : styles['hidden']}>
        {OTHER_PLACES.map((place) => (
          <PlaceLink key={place.to} {...place} onVisit={leave} />
        ))}
      </ul>
    </nav>
  );
}
