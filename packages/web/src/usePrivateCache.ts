import { useMemo } from 'react';
import { createQueryClient } from './createQueryClient.ts';

export const usePrivateCache = () => useMemo(() => createQueryClient(), []);
