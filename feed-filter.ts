import type { PluginSidebarThread } from "@get-bb/plugin-sdk/app";

export const FEED_FILTERS = [
  { id: "waiting-parents", label: "ожидающие родители" },
  { id: "unread-parents", label: "непрочитанные родители" },
  { id: "all-parents", label: "родители" },
  { id: "all-unread", label: "все непрочитанные" },
  { id: "all", label: "все" },
] as const;

export type FeedFilterId = (typeof FEED_FILTERS)[number]["id"];

export const DEFAULT_FEED_FILTER: FeedFilterId = "waiting-parents";

const FEED_FILTER_IDS: ReadonlySet<string> = new Set(FEED_FILTERS.map((filter) => filter.id));

export function isFeedFilterId(value: string): value is FeedFilterId {
  return FEED_FILTER_IDS.has(value);
}

export type FeedThread = Pick<
  PluginSidebarThread,
  "id" | "isUnread" | "isHidden" | "isArchived" | "parentThreadId" |
  "hasPendingInteraction" | "status" | "runtimeStatus" | "queuedWork" | "indicator"
>;

function isSubthread(thread: Pick<FeedThread, "parentThreadId">): boolean {
  return thread.parentThreadId !== null;
}

export function matchesFeedFilter(
  thread: FeedThread,
  filter: FeedFilterId,
): boolean {
  switch (filter) {
    case "all":
      return true;
    case "waiting-parents":
      return !isSubthread(thread) && (
        thread.isUnread ||
        thread.hasPendingInteraction ||
        thread.status === "error" ||
        thread.runtimeStatus === "waiting-for-host" ||
        thread.queuedWork === "failed" ||
        thread.indicator === "unread-error"
      );
    case "unread-parents":
      return thread.isUnread && !isSubthread(thread);
    case "all-unread":
      return thread.isUnread;
    case "all-parents":
      return !isSubthread(thread);
  }
}

export function selectThreadsForFeed<T extends FeedThread>(
  threads: readonly T[],
  filter: FeedFilterId,
): T[] {
  return threads
    .filter((thread) => !thread.isHidden && !thread.isArchived)
    .filter((thread) => matchesFeedFilter(thread, filter));
}
