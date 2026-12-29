"use client";

import Link from "next/link";
import { useSyncExternalStore, type ComponentProps } from "react";
import type { RECENT_QUERY_RESULT } from "@/sanity/sanity.types";

export type EssaySummary = RECENT_QUERY_RESULT[number];

// The list already knows the title, date and cover of the essay it opens.
// Keep them for the loading state, which cannot receive props from Next.js.
let opened: EssaySummary | undefined;
if (typeof window !== "undefined") {
  // Back and Forward can open an essay without a link.
  window.addEventListener("popstate", () => (opened = undefined));
}

const subscribe = () => () => {};
export function useOpenedEssay() {
  return useSyncExternalStore(
    subscribe,
    () => opened,
    () => undefined,
  );
}

type Props = Omit<ComponentProps<typeof Link>, "href"> & { essay: EssaySummary };

export function EssayLink({ essay, children, ...props }: Props) {
  return (
    <Link {...props} href={`/writing/${essay.slug}`} onClick={() => (opened = essay)}>
      {children ?? essay.title}
    </Link>
  );
}
