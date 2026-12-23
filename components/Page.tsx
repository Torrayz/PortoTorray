import { ViewTransition, type ReactNode } from 'react';

/** Wraps the content of every page, so that moving between pages looks like light sweeping over the next one. */
export function Page({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none">{children}</ViewTransition>;
}
