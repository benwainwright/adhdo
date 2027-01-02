import type { StuckItem } from '@starter/core';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { AsideProject } from './AsideProject.tsx';
import { describeStuck, isAside } from './describe-stuck.ts';
import type { SecondLookActions } from './second-look-actions.ts';
import { StuckProject } from './StuckProject.tsx';
import { StuckTask } from './StuckTask.tsx';

interface StuckCardProperties {
  readonly item: StuckItem;
  readonly today: string;
  readonly actions: SecondLookActions;
}

export function StuckCard({ item, today, actions }: StuckCardProperties) {
  if (item.kind === 'task') {
    return <StuckTask item={item} today={today} actions={actions.tasks} />;
  }
  const { title, project } = item;
  const Choices = isAside(item) ? AsideProject : StuckProject;
  return (
    <Card name={title} below={<Choices project={project} actions={actions} />}>
      <h3>{title}</h3>
      <Meta items={[describeStuck(item)]} />
    </Card>
  );
}
