"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Loader2, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { CommandItemRow } from "./command-item-row";
import { SCOPE_OPTIONS } from "./commands";
import type { CommandItem, CommandPaletteProps, CommandScope } from "./types";
import { useCommandSearch } from "./use-command-search";

export function CommandPaletteTrigger({
  onClick,
  placeholder = "Search or jump to...",
  className,
}: {
  onClick: () => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Search RoundZero"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      className={cn(
        "flex h-8 w-8 cursor-pointer items-center justify-center sm:justify-between gap-2 rounded-[9px] border border-black/[0.08] bg-black/[0.025] sm:ps-2.5 sm:pe-1.5 text-[13px] leading-none text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-64 lg:w-72 dark:border-white/[0.09] dark:bg-white/[0.035] dark:hover:bg-white/[0.065]",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Search className="size-3.5 shrink-0" strokeWidth={1.75} />
        <span className="hidden truncate leading-none sm:inline">
          {placeholder}
        </span>
      </span>
      <kbd className="hidden h-5 shrink-0 items-center justify-center rounded-[5px] bg-black/[0.055] px-1.5 font-sans text-[11px] font-medium leading-none text-muted-foreground sm:inline-flex dark:bg-white/[0.09]">
        <span className="hidden lg:inline">Ctrl /&nbsp;</span>⌘K
      </kbd>
    </button>
  );
}

export function CommandPalette({
  open,
  onOpenChange,
  isAdmin = false,
  extraItems,
  placeholder = "Search interviews, system design prompts, or pages...",
}: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<CommandScope>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeSource, setActiveSource] = useState<"keyboard" | "pointer">(
    "keyboard",
  );

  const { groups, flatItems, isLoadingRemote, hasRemoteError } =
    useCommandSearch({
      open,
      query,
      scope,
      isAdmin,
      extraItems,
    });

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setQuery("");
        setScope("all");
        setActiveId(null);
        setActiveSource("keyboard");
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  // Global Cmd/Ctrl + K toggle
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        !event.repeat &&
        !event.defaultPrevented &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        handleOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, handleOpenChange]);

  const activeItem =
    flatItems.find((item) => item.id === activeId) ?? flatItems[0];

  const executeItem = useCallback(
    (item: CommandItem) => {
      handleOpenChange(false);
      if (item.onSelect) {
        item.onSelect();
        return;
      }
      if (item.href) {
        router.push(item.href);
      }
    },
    [handleOpenChange, router],
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || !activeItem) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const currentIndex = flatItems.indexOf(activeItem);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex =
        (currentIndex + direction + flatItems.length) % flatItems.length;
      setActiveSource("keyboard");
      setActiveId(flatItems[nextIndex].id);
    } else if (event.key === "Enter") {
      event.preventDefault();
      executeItem(activeItem);
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] duration-150 motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 dark:bg-black/60" />

        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            previousFocus.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
            inputRef.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            previousFocus.current?.focus({ preventScroll: true });
          }}
          className={cn(
            "fixed inset-x-4 top-[8dvh] z-50 mx-auto flex max-h-[84dvh] max-w-[660px] flex-col overflow-hidden rounded-[18px] bg-popover text-popover-foreground",
            "border border-transparent shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_20px_50px_-14px_oklch(0_0_0/0.2)]",
            "dark:shadow-[0_0_0_1px_oklch(1_0_0/0.1),0_28px_64px_-16px_oklch(0_0_0/0.7)]",
            "duration-150 motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.98]",
          )}
        >
          <DialogPrimitive.Title className="sr-only">
            Search RoundZero
          </DialogPrimitive.Title>

          {/* Search input header */}
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border/60 px-5 focus-within:border-ring/60">
            {isLoadingRemote ? (
              <Loader2
                className="size-4.5 shrink-0 motion-safe:animate-spin text-muted-foreground"
                strokeWidth={1.75}
              />
            ) : (
              <Search
                className="size-4.5 shrink-0 text-muted-foreground"
                strokeWidth={1.75}
              />
            )}

            <input
              ref={inputRef}
              role="combobox"
              aria-label="Search interviews, system design prompts, or pages"
              aria-expanded={open}
              aria-controls="command-palette-listbox"
              aria-activedescendant={
                activeItem ? `cmd-item-${activeItem.id}` : undefined
              }
              aria-autocomplete="list"
              value={query}
              maxLength={200}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveSource("keyboard");
                setActiveId(null);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder={placeholder}
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:outline-none"
            />

            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setActiveId(null);
                  inputRef.current?.focus();
                }}
                className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
              >
                <X className="size-3.5" strokeWidth={1.85} />
              </button>
            )}

            <DialogPrimitive.Close
              aria-label="Close search"
              className="inline-flex h-6 shrink-0 cursor-pointer items-center rounded-[6px] bg-black/[0.05] px-1.5 text-[11px] font-medium leading-none text-muted-foreground transition-colors hover:bg-black/[0.08] hover:text-foreground dark:bg-white/[0.08] dark:hover:bg-white/[0.12]"
            >
              Esc
            </DialogPrimitive.Close>
          </div>

          {/* Scope filter pills */}
          <fieldset className="cmdk-scroll m-0 flex min-w-0 shrink-0 items-center gap-1 overflow-x-auto border-0 border-b border-border/50 px-4 py-2">
            <legend className="sr-only">Filter results</legend>
            {SCOPE_OPTIONS.map((option) => {
              const selected = scope === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setScope(option.id);
                    setActiveId(null);
                  }}
                  className={cn(
                    "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium transition-colors",
                    selected
                      ? "bg-black/[0.07] text-foreground dark:bg-white/[0.11] dark:text-white"
                      : "text-muted-foreground hover:bg-black/[0.035] hover:text-foreground dark:hover:bg-white/[0.05]",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </fieldset>

          {/* Grouped results list */}
          <div
            id="command-palette-listbox"
            role="listbox"
            aria-label="Search results"
            className="cmdk-scroll min-h-0 max-h-[420px] overflow-y-auto overscroll-contain p-2.5"
          >
            {groups.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                <output className="break-words [overflow-wrap:anywhere] text-sm font-medium text-foreground">
                  {isLoadingRemote
                    ? "Searching…"
                    : query.trim()
                      ? `No results for “${query.trim()}”`
                      : "No results in this category"}
                </output>
                {!isLoadingRemote && !hasRemoteError && (
                  <p className="mt-1 text-[12.5px] text-muted-foreground">
                    Try another keyword or switch back to All.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map((group) => (
                  <fieldset
                    key={group.id}
                    aria-labelledby={`cmd-group-${group.id}`}
                    className="m-0 min-w-0 space-y-1 border-0 p-0"
                  >
                    <div
                      id={`cmd-group-${group.id}`}
                      role="presentation"
                      className="px-3 pt-0.5 pb-1 text-[12px] font-medium text-muted-foreground"
                    >
                      {group.label}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item) => (
                        <CommandItemRow
                          key={item.id}
                          item={item}
                          active={item.id === activeItem?.id}
                          scrollOnActive={activeSource === "keyboard"}
                          onActivate={() => {
                            setActiveSource("pointer");
                            setActiveId(item.id);
                          }}
                          onSelect={executeItem}
                        />
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}
          </div>

          {hasRemoteError && !isLoadingRemote && (
            <output className="block border-t border-border px-4 py-2 text-[12px] text-muted-foreground">
              Some search results could not load. Try reopening search.
            </output>
          )}

          {/* Keyboard hints footer */}
          <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-t border-border/60 bg-black/[0.015] px-3 sm:px-4 text-[12px] text-muted-foreground dark:bg-white/[0.02]">
            <div className="hidden items-center gap-3.5 sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] bg-black/[0.05] px-1 text-[11px] font-medium leading-none dark:bg-white/[0.08]">
                  ↑
                </kbd>
                <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] bg-black/[0.05] px-1 text-[11px] font-medium leading-none dark:bg-white/[0.08]">
                  ↓
                </kbd>
                <span>navigate</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] bg-black/[0.05] px-1 text-[11px] font-medium leading-none dark:bg-white/[0.08]">
                  ↵
                </kbd>
                <span>open</span>
              </span>
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <kbd className="inline-flex h-5 items-center justify-center rounded-[5px] bg-black/[0.05] px-1.5 text-[11px] font-medium leading-none dark:bg-white/[0.08]">
                  Esc
                </kbd>
                <span>close</span>
              </span>
            </div>

            <span className="ms-auto tabular-nums">
              {flatItems.length} {flatItems.length === 1 ? "result" : "results"}
            </span>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
