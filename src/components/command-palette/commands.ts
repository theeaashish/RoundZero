import {
  Activity,
  Clock,
  Code2,
  CreditCard,
  LayoutGrid,
  Network,
  Plus,
  Settings,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import type {
  CommandGroup,
  CommandGroupId,
  CommandItem,
  CommandScope,
} from "./types";

export const GROUP_ORDER: readonly CommandGroupId[] = [
  "actions",
  "interviews",
  "design",
  "pages",
];

export const GROUP_LABELS: Record<CommandGroupId, string> = {
  actions: "Quick actions",
  interviews: "Recent interviews",
  design: "System design prompts",
  pages: "Pages",
};

export const SCOPE_OPTIONS: ReadonlyArray<{
  id: CommandScope;
  label: string;
}> = [
  { id: "all", label: "All" },
  { id: "actions", label: "Actions" },
  { id: "interviews", label: "Interviews" },
  { id: "design", label: "Design" },
  { id: "pages", label: "Pages" },
];

export const ACTION_COMMANDS: CommandItem[] = [
  {
    id: "action-new-interview",
    group: "actions",
    title: "New interview",
    subtitle: "Tailored to your role and resume",
    href: "/dashboard/interview/create",
    keywords: ["start", "create", "mock", "custom", "loop", "resume"],
    icon: Plus,
  },
  {
    id: "action-system-design",
    group: "actions",
    title: "System design arena",
    subtitle: "Interactive architecture & load checks",
    href: "/dashboard/practice/design",
    keywords: ["architecture", "dag", "diagram", "load", "practice"],
    icon: Network,
  },
  {
    id: "action-technical",
    group: "actions",
    title: "Technical interview",
    subtitle: "Coding, DSA & systems fundamentals",
    href: "/dashboard/interview/create?type=coding",
    keywords: ["coding", "dsa", "algorithms", "leetcode", "software"],
    icon: Code2,
  },
  {
    id: "action-behavioral",
    group: "actions",
    title: "Behavioral interview",
    subtitle: "STAR method & leadership prompts",
    href: "/dashboard/interview/create?type=behavioral",
    keywords: ["star", "leadership", "soft skills", "culture"],
    icon: Users,
  },
];

export const PAGE_COMMANDS: CommandItem[] = [
  {
    id: "page-overview",
    group: "pages",
    title: "Overview",
    subtitle: "Dashboard summary & cadence",
    href: "/dashboard",
    keywords: ["home", "dashboard", "summary"],
    icon: LayoutGrid,
  },
  {
    id: "page-history",
    group: "pages",
    title: "History",
    subtitle: "Past interviews & scorecards",
    href: "/dashboard/interview",
    keywords: ["sessions", "past", "reports", "scorecards", "transcript"],
    icon: Clock,
  },
  {
    id: "page-analytics",
    group: "pages",
    title: "Analytics",
    subtitle: "Score trends, heatmap & breakdowns",
    href: "/dashboard/analytics",
    keywords: ["charts", "metrics", "progress", "trends", "heatmap", "pdf"],
    icon: Activity,
  },
  {
    id: "page-billing",
    group: "pages",
    title: "Billing",
    subtitle: "Subscription, usage & invoices",
    href: "/dashboard/billing",
    keywords: ["plan", "upgrade", "stripe", "subscription", "pricing"],
    icon: CreditCard,
  },
  {
    id: "page-settings",
    group: "pages",
    title: "Settings",
    subtitle: "Account, security & preferences",
    href: "/dashboard/settings",
    keywords: ["profile", "password", "passkey", "theme", "account"],
    icon: Settings,
  },
];

export const ADMIN_COMMANDS: CommandItem[] = [
  {
    id: "page-admin-design-gen",
    group: "pages",
    title: "Problem generator",
    subtitle: "Create new system design prompts",
    href: "/admin/design-problems/new",
    keywords: ["admin", "generate", "prompt", "design"],
    icon: SlidersHorizontal,
  },
];

/**
 * Pure relevance scorer: higher score = stronger match, 0 = no match.
 * Prefix matches on title outrank substring matches and keyword hits.
 */
export function scoreCommand(item: CommandItem, rawQuery: string): number {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return 1;

  const tokens = query.split(/\s+/).filter(Boolean);
  const title = item.title.toLowerCase();
  const subtitle = (item.subtitle ?? "").toLowerCase();
  const keywords = (item.keywords ?? []).join(" ").toLowerCase();
  const haystack = `${title} ${subtitle} ${keywords}`;

  let total = 0;

  for (const token of tokens) {
    if (!haystack.includes(token)) return 0;

    if (title === token) total += 100;
    else if (title.startsWith(token)) total += 60;
    else if (title.includes(` ${token}`)) total += 40;
    else if (title.includes(token)) total += 25;
    else if (keywords.includes(token)) total += 15;
    else if (subtitle.includes(token)) total += 10;
  }

  return total;
}

export function filterAndGroupCommands(
  items: CommandItem[],
  query: string,
  scope: CommandScope,
): CommandGroup[] {
  const scoped =
    scope === "all" ? items : items.filter((item) => item.group === scope);

  const scored: Array<{ item: CommandItem; score: number }> = [];
  for (const item of scoped) {
    const score = scoreCommand(item, query);
    if (score > 0) scored.push({ item, score });
  }

  const trimmed = query.trim();
  const bucketMap = new Map<
    CommandGroupId,
    Array<{ item: CommandItem; score: number }>
  >();

  for (const entry of scored) {
    const list = bucketMap.get(entry.item.group) ?? [];
    list.push(entry);
    bucketMap.set(entry.item.group, list);
  }

  const groups: CommandGroup[] = [];
  for (const groupId of GROUP_ORDER) {
    const entries = bucketMap.get(groupId);
    if (!entries || entries.length === 0) continue;

    if (trimmed) {
      entries.sort((a, b) => b.score - a.score);
    }

    groups.push({
      id: groupId,
      label: GROUP_LABELS[groupId],
      items: entries.map((entry) => entry.item),
    });
  }

  return groups;
}
