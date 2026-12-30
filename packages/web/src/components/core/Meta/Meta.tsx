import styles from './Meta.module.css';

interface MetaProperties {
  readonly mark?: string;
  readonly items: readonly string[];
}

export function Meta({ mark = '', items }: MetaProperties) {
  const written = items.filter(Boolean);
  return mark === '' && written.length === 0 ? null : (
    <div className={styles['meta']}>
      {mark !== '' && <span className={styles['mark']}>{mark}</span>}
      {written.map((item) => (
        <span key={item} className={styles['item']}>
          {item}
        </span>
      ))}
    </div>
  );
}
