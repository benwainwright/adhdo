import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import {
  describeLastTime,
  describeRhythm,
} from '#src/components/domain/responsibilities/describe-responsibility.ts';
import { ResponsibilityForm } from '#src/components/domain/responsibilities/ResponsibilityForm/ResponsibilityForm.tsx';
import { listAside } from './list-actions.ts';
import { ResponsibilityButtons } from './ResponsibilityButtons.tsx';
import {
  useResponsibilityCard,
  type ResponsibilityCardProperties,
} from './useResponsibilityCard.ts';

export function ResponsibilityCard(properties: ResponsibilityCardProperties) {
  const card = useResponsibilityCard(properties);
  const { responsibility, today } = properties;
  const { title, status } = responsibility;
  if (card.panel === 'edit') {
    const form = { name: `Edit ${title}`, saveLabel: 'Save', start: responsibility };
    return (
      <Card name={title}>
        <ResponsibilityForm {...form} save={card.save} close={card.leave} />
      </Card>
    );
  }
  const row = { look: 'bare' as const, name: `Actions for ${title}`, subject: title };
  const whileActive = status === 'active' && {
    finish: card.finish,
    aside: <ButtonRow {...row} actions={listAside(card)} />,
  };
  const buttons = <ResponsibilityButtons {...{ responsibility, today, card }} />;
  return (
    <Card name={title} {...whileActive} below={buttons}>
      <h3>{title}</h3>
      <Meta items={[describeRhythm(responsibility), describeLastTime(responsibility, today)]} />
    </Card>
  );
}
