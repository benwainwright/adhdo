import { ConfigProvider } from 'antd';
import type { ReactNode } from 'react';

const THEME = {
  token: {
    colorPrimary: '#127765',
    colorPrimaryHover: '#0b5c4e',
    colorPrimaryActive: '#08463b',
  },
};

export function Theme({ children }: { readonly children: ReactNode }) {
  return <ConfigProvider theme={THEME}>{children}</ConfigProvider>;
}
