import { createContext, useContext } from 'react';

export const NoticePlace = createContext<HTMLElement | null>(null);

export const useNoticePlace = () => useContext(NoticePlace);
