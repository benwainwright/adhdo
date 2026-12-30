import { Plus } from 'lucide-react';
import { Button } from '#src/components/core/Button.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import type { useTaskBacklog } from './useTaskBacklog.ts';

const FORM = { name: 'New task', saveLabel: 'Save task', start: {} };

type NewTaskProperties = Readonly<
  Pick<ReturnType<typeof useTaskBacklog>, 'isAdding' | 'open' | 'leave' | 'save'>
>;

export function NewTask({ isAdding, open, leave, save }: NewTaskProperties) {
  return (
    <>
      <PageHeader title="Tasks">
        {!isAdding && <Button isMain icon={Plus} label="New task" onPress={open} />}
      </PageHeader>
      {isAdding && (
        <Panel>
          <TaskForm {...FORM} save={save} close={leave} />
        </Panel>
      )}
    </>
  );
}
