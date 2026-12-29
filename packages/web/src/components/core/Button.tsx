import { Button as AntButton } from 'antd';

type ButtonProperties = {
  readonly label: string;
  readonly description?: string;
} & ({ readonly onPress: () => void } | { readonly submits: true; readonly isBusy: boolean });

export function Button({ label, description = label, ...action }: ButtonProperties) {
  return 'submits' in action ? (
    <AntButton block htmlType="submit" loading={action.isBusy} aria-label={description}>
      {label}
    </AntButton>
  ) : (
    <AntButton aria-label={description} onClick={action.onPress}>
      {label}
    </AntButton>
  );
}
