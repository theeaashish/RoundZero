"use client";

import { ChevronDown, GripVertical, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  DESIGN_NODES,
  type DesignNode,
  NODE_CATEGORIES,
} from "@/lib/design-nodes";
import { cn } from "@/lib/utils";

export const CUSTOM_NODES = {
  systemNode: "systemNode",
} as const;

export function NodeSidebar() {
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const onDragStart = (
    event: React.DragEvent<HTMLButtonElement>,
    nodeType: string,
    label: string,
    details?: string,
  ) => {
    event.dataTransfer.setData("application/reactflow/type", nodeType);
    event.dataTransfer.setData("application/reactflow/label", label);
    if (details) {
      event.dataTransfer.setData("application/reactflow/details", details);
    }
    event.dataTransfer.effectAllowed = "move";
  };

  const toggle = (id: string) =>
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));

  const filteredNodes = search.trim()
    ? DESIGN_NODES.filter(
        (n) =>
          n.label.toLowerCase().includes(search.toLowerCase()) ||
          n.type.toLowerCase().includes(search.toLowerCase()) ||
          n.details?.toLowerCase().includes(search.toLowerCase()),
      )
    : DESIGN_NODES;

  const groupedNodes = useMemo(() => {
    const groups: Record<string, DesignNode[]> = {};
    for (const node of filteredNodes) {
      if (!groups[node.category]) {
        groups[node.category] = [];
      }
      groups[node.category].push(node);
    }
    return groups;
  }, [filteredNodes]);

  return (
    <aside className="flex min-h-0 w-[224px] shrink-0 flex-col overflow-hidden border-e border-border/70 bg-background">
      <div className="shrink-0 p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            maxLength={200}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find component..."
            aria-label="Filter architecture components"
            className="h-8 w-full rounded-[8px] border border-transparent bg-muted/70 ps-8 pe-3 text-[12.5px] text-foreground placeholder:text-muted-foreground transition-colors focus:border-border focus:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>
      </div>

      <div className="cmdk-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-6">
        <div className="space-y-2.5">
          {NODE_CATEGORIES.map((category) => {
            const categoryNodes = groupedNodes[category.id] ?? [];
            if (categoryNodes.length === 0) return null;

            const isCollapsed = collapsed[category.id];

            return (
              <div key={category.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggle(category.id)}
                  aria-expanded={!isCollapsed}
                  className="flex w-full cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 text-start transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <ChevronDown
                    className={cn(
                      "size-3 shrink-0 text-muted-foreground transition-transform duration-150 ease-out",
                      isCollapsed && "-rotate-90",
                    )}
                  />
                  <span className="flex-1 truncate text-[12px] font-medium text-muted-foreground">
                    {category.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground/70 tabular-nums">
                    {categoryNodes.length}
                  </span>
                </button>

                {!isCollapsed ? (
                  <div className="space-y-0.5">
                    {categoryNodes.map((node: DesignNode) => {
                      const Icon = node.icon;

                      return (
                        <button
                          key={node.type}
                          type="button"
                          draggable
                          title={
                            [node.details, node.description]
                              .filter(Boolean)
                              .join(" — ") || undefined
                          }
                          onDragStart={(event) =>
                            onDragStart(
                              event,
                              node.type,
                              node.label,
                              node.details,
                            )
                          }
                          className="group flex h-8 w-full cursor-grab items-center gap-2 rounded-[8px] px-2 text-start transition-colors hover:bg-muted/75 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <span className="flex size-5.5 shrink-0 items-center justify-center rounded-[6px] bg-muted/80 text-foreground/80 transition-colors group-hover:bg-background group-hover:text-primary group-hover:shadow-[var(--surface-ring)]">
                            <Icon className="size-3.5" />
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-foreground">
                            {node.label}
                          </span>
                          <GripVertical className="size-3 shrink-0 text-muted-foreground/0 transition-colors group-hover:text-muted-foreground/60" />
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}

          {filteredNodes.length === 0 && search.trim() ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-[12.5px] font-medium text-foreground">
                No matches
              </p>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                Try another name.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
