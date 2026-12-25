"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ModeToggleProps
  extends React.ComponentPropsWithoutRef<typeof Button> {}

export function ModeToggle({ className, ...props }: ModeToggleProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = React.useCallback(() => {
    // If next-themes hasn't resolved yet on client, fall back to checking the DOM class
    const isDark = mounted
      ? resolvedTheme === "dark"
      : document.documentElement.classList.contains("dark");

    setTheme(isDark ? "light" : "dark");
  }, [mounted, resolvedTheme, setTheme]);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={cn(
        "relative size-8 rounded-full text-muted-foreground hover:text-foreground",
        "button-press-motion",
        className,
      )}
      {...props}
    >
      {/* Sun Icon (Visible in Light Mode) */}
      <Sun
        aria-hidden="true"
        className="size-4 opacity-100 transition-opacity duration-150 ease-out dark:opacity-0"
      />

      {/* Moon Icon (Visible in Dark Mode) */}
      <Moon
        aria-hidden="true"
        className="absolute size-4 opacity-0 transition-opacity duration-150 ease-out dark:opacity-100"
      />
    </Button>
  );
}
