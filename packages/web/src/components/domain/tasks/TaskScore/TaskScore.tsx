import type { Task } from '@starter/core';
import { LoadStatus } from '#src/components/core/LoadStatus.tsx';
import styles from './TaskScore.module.css';
import { useTaskScore } from './useTaskScore.ts';

export function TaskScore({ task }: { readonly task: Task }) {
  const { state, retry } = useTaskScore(task);
  return (
    <section aria-label={`Priority score for ${task.title}`} className={styles['score']}>
      {state.kind === 'ready' ? (
        <>
          {state.data.hold !== '' && <p>{state.data.hold}</p>}
          {state.data.parts.length === 0 && <p>Nothing adds to its score or takes away from it.</p>}
          <dl className={styles['parts']}>
            {state.data.parts.map(({ text, points }) => (
              <div key={text} className={styles['part']}>
                <dt>{text}</dt>
                <dd>{points}</dd>
              </div>
            ))}
            <div className={styles['part']}>
              <dt>Priority score</dt>
              <dd>{state.data.total}</dd>
            </div>
          </dl>
          <p className={styles['note']}>
            Higher scores tend to come up first, if they fit your energy and time.
          </p>
        </>
      ) : (
        <LoadStatus kind={state.kind} what="the priority score" retry={retry} />
      )}
    </section>
  );
}
