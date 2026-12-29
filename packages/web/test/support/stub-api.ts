import type { Account } from '@starter/core';
import { vi } from 'bun:test';

export const ADMIN: Account = {
  id: '3f0e7f3a-6f0b-4c53-9d0b-6d2f6f0a1b2c',
  email: 'admin@example.com',
  role: 'admin',
  status: 'active',
};

export const ADA: Account = {
  id: '7a1c2f9e-0d4b-4e8a-8f3c-2b5d6e7f8a9b',
  email: 'ada@example.com',
  role: 'member',
  status: 'pending',
};

type Answer = [body: unknown, status?: number];

export function stubApi(answers: Record<string, Answer>) {
  const current = new Map(Object.entries(answers));
  const fetch = vi.fn((input: string, init: RequestInit = {}) => {
    const answer = current.get(`${init.method ?? 'GET'} ${new URL(input).pathname}`);
    if (!answer) {
      return Promise.reject(new Error('offline'));
    }
    const [body, status = 200] = answer;
    return Promise.resolve(Response.json(body, { status }));
  });
  vi.stubGlobal('fetch', fetch);
  return {
    fetch,
    answer: (request: string, answer: Answer) => {
      current.set(request, answer);
    },
  };
}
