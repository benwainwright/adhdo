import type { ReactNode } from 'react';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { MORE } from '#src/components/core/ButtonRow/more-look.ts';
import { Card } from '#src/components/core/Card/Card.tsx';

interface QuietCardProperties {
  readonly title: string;
  readonly about: ReactNode;
  readonly finish: () => void;
  readonly skip: () => void;
  readonly start?: Action | undefined;
  readonly isOpen: boolean;
  readonly switchMore: () => void;
  readonly children: ReactNode;
}

export function QuietCard({ title, about, finish, skip, start, ...details }: QuietCardProperties) {
  const { isOpen, switchMore, children } = details;
  const more = [{ ...MORE, isExpanded: isOpen, onPress: switchMore }];
  const other = [...(start ? [start] : []), { label: 'Show another', onPress: skip }];
  return (
    <Card
      name={title}
      finish={finish}
      aside={<ButtonRow look="bare" name={`Actions for ${title}`} subject={title} actions={more} />}
      below={
        <>
          <ButtonRow look="quiet" name={`Instead of ${title}`} subject={title} actions={other} />
          {children}
        </>
      }
    >
      {about}
    </Card>
  );
}
