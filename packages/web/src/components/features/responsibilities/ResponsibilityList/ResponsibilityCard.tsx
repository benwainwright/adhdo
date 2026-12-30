import { Card } from '#src/components/core/Card/Card.tsx';
import {
  describeLastTime,
  describeRhythm,
} from '#src/components/domain/responsibilities/describe-responsibility.ts';
import { ResponsibilityForm } from '#src/components/domain/responsibilities/ResponsibilityForm/ResponsibilityForm.tsx';
import { ResponsibilityButtons } from './ResponsibilityButtons.tsx';
import {
  useResponsibilityCard,
  type ResponsibilityCardProperties,
} from './useResponsibilityCard.ts';

export function ResponsibilityCard(properties: ResponsibilityCardProperties) {
  const card = useResponsibilityCard(properties);
  const { responsibility, today } = properties;
  const { title } = responsibility;
  return (
    <Card name={title}>
      <h3>{title}</h3>
      {card.panel === 'edit' ? (
        <ResponsibilityForm
          name={`Edit ${title}`}
          saveLabel="Save"
          start={responsibility}
          save={card.save}
          close={card.leave}
        />
      ) : (
        <>
          <p>{describeRhythm(responsibility)}</p>
          <p>{describeLastTime(responsibility, today)}</p>
          <ResponsibilityButtons responsibility={responsibility} today={today} card={card} />
        </>
      )}
    </Card>
  );
}
