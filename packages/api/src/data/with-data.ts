import type { Context } from 'hono';
import { declarePolicy } from '#src/app/answer-not-modified.ts';
import type { Access, RevisionCache } from './repository.ts';

type Versioned = { getRevision(cache: RevisionCache): unknown };
type Declaration<Read, Write, Both> = {
  read?: readonly Read[];
  write?: readonly Write[];
  readWrite?: readonly Both[];
  addToEtag?: (context: Context) => unknown;
};

function selectData<Registry, Read, Write, Both>(
  repositories: Registry,
  declaration: Declaration<Read, Write, Both>,
): { data: Access<Registry, Read, Write, Both>; generate?: (context: Context) => Promise<unknown> };
function selectData(
  repositories: Record<string, Versioned>,
  declaration: Declaration<string, string, string>,
) {
  const { read = [], write = [], readWrite = [], addToEtag } = declaration;
  const names = new Set([...read, ...write, ...readWrite]);
  const data = Object.fromEntries(Object.entries(repositories).filter(([name]) => names.has(name)));
  if (read.length === 0 || write.length > 0 || readWrite.length > 0) {
    return { data };
  }
  async function generate(context: Context) {
    const cache: RevisionCache = new Map();
    const revisions = await Promise.all(
      Object.values(data).map((repository) => repository.getRevision(cache)),
    );
    return [revisions, await addToEtag?.(context)];
  }
  return { data, generate };
}

export function createWithData<Registry extends Record<keyof Registry, Versioned>>(
  repositories: Registry,
) {
  type Name = keyof Registry & string;
  return function withData<
    Result extends Response | Promise<Response>,
    Read extends Name = never,
    Write extends Name = never,
    Both extends Name = never,
    Received extends Context = Context,
  >(
    declaration: Declaration<Read, Write, Both>,
    handle: (data: Access<Registry, Read, Write, Both>, context: Received) => Result,
  ) {
    const { data, generate } = selectData(repositories, declaration);
    return declarePolicy((context: Received) => {
      if (!generate) {
        context.header('cache-control', 'no-store');
      }
      return handle({ ...data }, context);
    }, generate);
  };
}
