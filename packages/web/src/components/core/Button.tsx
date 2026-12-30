import { Button as AntButton } from 'antd';
import type { LucideIcon } from 'lucide-react';

export interface ButtonAppearance {
  readonly isMain?: boolean;
  readonly isDanger?: boolean;
  readonly look?: 'plain' | 'quiet' | 'bare' | 'tile' | 'floating';
  readonly icon?: LucideIcon;
  readonly hidesLabel?: 'always' | 'onPhones';
  readonly isExpanded?: boolean;
}

type ButtonProperties = ButtonAppearance & {
  readonly label: string;
  readonly description?: string;
} & ({ readonly onPress: () => void } | { readonly submits: true; readonly isBusy: boolean });

const LOOKS = {
  main: { type: 'primary' },
  plain: { color: 'default', variant: 'outlined' },
  quiet: { color: 'default', variant: 'filled' },
  bare: { color: 'default', variant: 'text' },
  tile: { color: 'default', variant: 'outlined' },
  floating: { type: 'primary' },
} as const;

const DANGER = { color: 'danger' } as const;

const LABEL_CLASSES = new Map([
  ['always', 'button-icon'],
  ['onPhones', 'button-icon button-icon-on-phones'],
]);

function describeLook({ isMain = false, look = 'plain', ...appearance }: ButtonAppearance) {
  const { icon: Icon, hidesLabel = 'never', isDanger = false, isExpanded } = appearance;
  return {
    ...LOOKS[isMain ? 'main' : look],
    ...(isDanger && DANGER),
    className: `button-${look} ${LABEL_CLASSES.get(hidesLabel) ?? ''}`,
    icon: Icon && <Icon />,
    'aria-expanded': isExpanded,
  };
}

export function Button({ label, description = label, ...properties }: ButtonProperties) {
  const look = { ...describeLook(properties), 'aria-label': description };
  const text = <span className="button-label">{label}</span>;
  return 'submits' in properties ? (
    <AntButton {...look} htmlType="submit" loading={properties.isBusy}>
      {text}
    </AntButton>
  ) : (
    <AntButton {...look} onClick={properties.onPress}>
      {text}
    </AntButton>
  );
}
