import { Button as AntButton } from 'antd';

type ButtonProperties = {
  readonly label: string;
  readonly description?: string;
  readonly isMain?: boolean;
} & ({ readonly onPress: () => void } | { readonly submits: true; readonly isBusy: boolean });

export function Button({
  label,
  description = label,
  isMain = false,
  ...action
}: ButtonProperties) {
  const type = isMain ? 'primary' : 'default';
  return 'submits' in action ? (
    <AntButton block type={type} htmlType="submit" loading={action.isBusy} aria-label={description}>
      {label}
    </AntButton>
  ) : (
    <AntButton type={type} aria-label={description} onClick={action.onPress}>
      {label}
    </AntButton>
  );
}
