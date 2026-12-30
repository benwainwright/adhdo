import { Plus } from 'lucide-react';
import { Button } from '#src/components/core/Button.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { ProjectForm } from '#src/components/domain/projects/ProjectForm/ProjectForm.tsx';
import type { useProjectList } from './useProjectList.ts';

const FORM = { name: 'New project', saveLabel: 'Save project', start: {} };

type NewProjectProperties = Readonly<
  Pick<ReturnType<typeof useProjectList>, 'isAdding' | 'open' | 'leave' | 'save'>
>;

export function NewProject({ isAdding, open, leave, save }: NewProjectProperties) {
  return (
    <>
      <PageHeader title="Projects">
        {!isAdding && <Button isMain icon={Plus} label="New project" onPress={open} />}
      </PageHeader>
      {isAdding && (
        <Panel>
          <ProjectForm {...FORM} save={save} close={leave} />
        </Panel>
      )}
    </>
  );
}
