import { Plus } from 'lucide-react';
import { Button } from '#src/components/core/Button.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { ResponsibilityForm } from '#src/components/domain/responsibilities/ResponsibilityForm/ResponsibilityForm.tsx';
import type { useResponsibilityList } from './useResponsibilityList.ts';

const HEADER = { title: 'Responsibilities', hint: 'Things that come round again.' };
const FORM = { name: 'New responsibility', saveLabel: 'Save responsibility', start: {} };

type NewResponsibilityProperties = Readonly<
  Pick<ReturnType<typeof useResponsibilityList>, 'isAdding' | 'open' | 'leave' | 'save'>
>;

export function NewResponsibility({ isAdding, open, leave, save }: NewResponsibilityProperties) {
  const button = { label: 'New', description: 'New responsibility', icon: Plus, onPress: open };
  return (
    <>
      <PageHeader {...HEADER}>{!isAdding && <Button isMain {...button} />}</PageHeader>
      {isAdding && (
        <Panel>
          <ResponsibilityForm {...FORM} save={save} close={leave} />
        </Panel>
      )}
    </>
  );
}
