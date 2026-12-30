import styles from './DatedRow.module.css';

interface DatedRowProperties {
  readonly when: string;
  readonly text: string;
  readonly detail?: string;
}

export function DatedRow({ when, text, detail = '' }: DatedRowProperties) {
  return (
    <div className={styles['row']}>
      <p className={styles['when']}>{when}</p>
      <div className={styles['what']}>
        <p>{text}</p>
        {detail !== '' && <p className={styles['detail']}>{detail}</p>}
      </div>
    </div>
  );
}
