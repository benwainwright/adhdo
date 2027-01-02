import { ConfigProvider } from 'antd';
import type { ReactNode } from 'react';

const THEME = {
  token: {
    colorPrimary: '#127765',
    colorPrimaryHover: '#0b5c4e',
    colorPrimaryActive: '#08463b',
    colorError: '#a4262c',
    colorErrorBg: '#fcf1f1',
    colorErrorBgFilledHover: '#f8e3e3',
    colorErrorBgActive: '#f3d5d5',
    colorText: '#17212b',
    colorBorder: '#87929c',
    fontFamily: 'inherit',
    fontSize: 15,
    fontSizeLG: 16,
    controlHeight: 40,
    controlHeightLG: 44,
    borderRadius: 10,
    borderRadiusLG: 10,
  },
  components: {
    Dropdown: { paddingBlock: 10, controlPaddingHorizontal: 14 },
    Button: {
      primaryShadow: 'none',
      defaultShadow: 'none',
      defaultBorderColor: '#c5cdd4',
    },
  },
};

const PLAIN_BUTTONS = { autoInsertSpace: false };

export function Theme({ children }: { readonly children: ReactNode }) {
  return (
    <ConfigProvider theme={THEME} button={PLAIN_BUTTONS}>
      {children}
    </ConfigProvider>
  );
}
