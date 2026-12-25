import type { ComponentType } from "react";

export type CommandGroupId = "actions" | "interviews" | "design" | "pages";

export type CommandScope = "all" | CommandGroupId;

export type CommandIcon = ComponentType<{
  className?: string;
  strokeWidth?: number;
}>;

export type CommandBadgeTone = "neutral" | "amber" | "emerald" | "cobalt";

export interface CommandItemBadge {
  label: string;
  tone: CommandBadgeTone;
}

export interface CommandItem {
  id: string;
  group: CommandGroupId;
  title: string;
  subtitle?: string;
  href?: string;
  onSelect?: () => void;
  keywords?: string[];
  icon: CommandIcon;
  meta?: string;
  badge?: CommandItemBadge;
}

export interface CommandGroup {
  id: CommandGroupId;
  label: string;
  items: CommandItem[];
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin?: boolean;
  /** Optional extra commands supplied by the host screen */
  extraItems?: CommandItem[];
  placeholder?: string;
}
