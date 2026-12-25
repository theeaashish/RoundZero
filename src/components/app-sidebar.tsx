"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  CreditCard,
  Home,
  LayoutGrid,
  LogOut,
  type LucideIcon,
  Network,
  Plus,
  Settings,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RoundZeroLogoIcon } from "@/app/(marketing)/_components/brand-mark";
import { DitherAvatar } from "@/app/(marketing)/_components/dither-avatar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSignOut } from "@/hooks/use-signout";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";

interface NavItemConfig {
  title: string;
  url: string;
  icon: LucideIcon;
}

const primaryNavItems: NavItemConfig[] = [
  {
    title: "Overview",
    url: "/dashboard",
    icon: LayoutGrid,
  },
  {
    title: "History",
    url: "/dashboard/interview",
    icon: Clock,
  },
  {
    title: "Analytics",
    url: "/dashboard/analytics",
    icon: Activity,
  },
];

const secondaryNavItems: NavItemConfig[] = [
  {
    title: "System design",
    url: "/dashboard/practice/design",
    icon: Network,
  },
];

const adminNavItems: NavItemConfig[] = [
  {
    title: "Problem generator",
    url: "/admin/design-problems/new",
    icon: SlidersHorizontal,
  },
];

function SidebarNavRow({
  item,
  active,
  onNavigate,
}: {
  item: NavItemConfig;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={item.title}
        className={cn(
          "h-8 rounded-[8px] px-2 text-[13.5px] font-normal text-muted-foreground transition-colors",
          "hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]",
          "data-[active=true]:bg-black/[0.065] data-[active=true]:font-medium data-[active=true]:text-foreground",
          "dark:data-[active=true]:bg-white/[0.1] dark:data-[active=true]:text-white",
        )}
      >
        <Link
          href={item.url}
          onNavigate={onNavigate}
          aria-current={active ? "location" : undefined}
          aria-label={item.title}
        >
          <item.icon
            className={cn(
              "size-4 shrink-0 transition-colors",
              active ? "text-foreground" : "text-muted-foreground",
            )}
            strokeWidth={active ? 1.85 : 1.6}
          />
          <span className="truncate">{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const closeMobileSidebar = () => setOpenMobile(false);
  const { data: session } = authClient.useSession();
  const signOut = useSignOut();
  const { data: billingState } = useQuery({
    ...orpc.billing.getState.queryOptions({
      input: {},
      meta: { suppressErrorToast: true },
      staleTime: 1000 * 30,
    }),
    enabled: !!session?.user,
  });

  const isCreateActive = pathname === "/dashboard/interview/create";

  const isActive = (url: string) => {
    if (url === "/dashboard") return pathname === url;
    if (url === "/dashboard/interview") {
      return (
        pathname === url || (pathname.startsWith(`${url}/`) && !isCreateActive)
      );
    }
    return pathname.startsWith(url);
  };

  const isAdmin = session?.user?.role === "admin";
  const isUnlimited = billingState?.usage.isUnlimited ?? false;
  const used = billingState?.usage.used ?? 0;
  const limit = billingState?.usage.limit ?? 0;
  const usagePercent =
    isUnlimited || !limit ? 0 : Math.min(Math.round((used / limit) * 100), 100);
  const isElite = billingState?.planId === "elite";
  const avatarSeed =
    session?.user?.email || session?.user?.id || session?.user?.name || "user";

  return (
    <Sidebar collapsible="icon" variant="inset" className="overflow-hidden">
      <SidebarHeader className="px-2.5 pt-3.5 pb-1.5 group-data-[collapsible=icon]:px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link
              href="/"
              onNavigate={closeMobileSidebar}
              aria-label="RoundZero home"
              className="flex h-8 items-center gap-2.5 rounded-[8px] px-1.5 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <RoundZeroLogoIcon className="size-6 shrink-0 rounded-[6px]" />
              <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                RoundZero
              </span>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-0 overflow-x-hidden px-2.5 group-data-[collapsible=icon]:px-2">
        <div className="pt-2 pb-3.5">
          <Link
            href="/dashboard/interview/create"
            onNavigate={closeMobileSidebar}
            aria-current={isCreateActive ? "page" : undefined}
            title="New interview"
            className={cn(
              "btn-tactile-primary button-press-motion flex h-8.5 w-full items-center justify-center gap-1.5 rounded-[9px] px-3 text-[13px] font-medium whitespace-nowrap",
              isCreateActive &&
                "ring-2 ring-primary/30 ring-offset-2 ring-offset-sidebar",
              "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0",
            )}
          >
            <Plus className="size-3.5 shrink-0" strokeWidth={2.2} />
            <span className="group-data-[collapsible=icon]:hidden">
              New interview
            </span>
          </Link>
        </div>

        {/* Core navigation */}
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {primaryNavItems.map((item) => (
                <SidebarNavRow
                  key={item.title}
                  item={item}
                  active={isActive(item.url)}
                  onNavigate={closeMobileSidebar}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Secondary navigation separated by space only (no eyebrows or rules) */}
        <SidebarGroup className="p-0 pt-4">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {secondaryNavItems.map((item) => (
                <SidebarNavRow
                  key={item.title}
                  item={item}
                  active={isActive(item.url)}
                  onNavigate={closeMobileSidebar}
                />
              ))}
              {isAdmin
                ? adminNavItems.map((item) => (
                    <SidebarNavRow
                      key={item.title}
                      item={item}
                      active={isActive(item.url)}
                      onNavigate={closeMobileSidebar}
                    />
                  ))
                : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Borderless matte plan link card */}
        <div className="mt-auto pt-4 pb-1 group-data-[collapsible=icon]:hidden">
          <Link
            href="/dashboard/billing"
            onNavigate={closeMobileSidebar}
            className="group block rounded-[11px] bg-black/[0.035] px-3 py-2.5 transition-colors hover:bg-black/[0.055] dark:bg-white/[0.045] dark:hover:bg-white/[0.07]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[13px] font-medium text-foreground">
                {billingState ? `${billingState.plan.name} plan` : "Plan"}
              </span>
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/70 transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-foreground" />
            </div>

            {!billingState ? (
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Manage billing
              </p>
            ) : isUnlimited ? (
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Unlimited · Manage billing
              </p>
            ) : (
              <div className="mt-2 space-y-1.5">
                <div className="h-1 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.12]">
                  <div
                    className={cn(
                      "h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out",
                      usagePercent >= 90 ? "bg-rose-500" : "bg-primary",
                    )}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
                <p className="text-[11.5px] text-muted-foreground tabular-nums">
                  {used} of {limit} used · {isElite ? "Billing" : "Upgrade"}
                </p>
              </div>
            )}
          </Link>
        </div>
      </SidebarContent>

      <SidebarFooter className="px-2.5 pt-1 pb-2.5 group-data-[collapsible=icon]:px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  aria-label="Open account menu"
                  className="h-11 w-full rounded-[10px] px-1.5 transition-colors hover:bg-black/[0.045] dark:hover:bg-white/[0.06] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                >
                  <Avatar className="size-7">
                    <AvatarImage
                      src={session?.user?.image ?? undefined}
                      alt=""
                      className="rounded-full object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                    />
                    <AvatarFallback className="bg-transparent">
                      <DitherAvatar seed={avatarSeed} size={28} />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col items-start text-start group-data-[collapsible=icon]:hidden">
                    <span className="w-full truncate text-[13px] font-medium leading-tight text-foreground">
                      {session?.user?.name || "Account"}
                    </span>
                    <span className="w-full truncate text-[11.5px] leading-tight text-muted-foreground">
                      {session?.user?.email || ""}
                    </span>
                  </div>
                  <ChevronsUpDown
                    className="ms-auto size-3.5 shrink-0 text-muted-foreground/80 group-data-[collapsible=icon]:hidden"
                    strokeWidth={1.7}
                  />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                align="start"
                className="w-56 rounded-[12px] overscroll-contain"
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-0.5">
                    <p className="text-[13px] font-medium text-foreground">
                      {session?.user?.name || "Account"}
                    </p>
                    <p className="truncate text-[12px] text-muted-foreground">
                      {session?.user?.email || ""}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href="/" onNavigate={closeMobileSidebar}>
                      <Home className="me-2 size-4" strokeWidth={1.65} />
                      Home
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href="/dashboard/settings"
                      onNavigate={closeMobileSidebar}
                    >
                      <Settings className="me-2 size-4" strokeWidth={1.65} />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href="/dashboard/billing"
                      onNavigate={closeMobileSidebar}
                    >
                      <CreditCard className="me-2 size-4" strokeWidth={1.65} />
                      Billing
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={signOut}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="me-2 size-4" strokeWidth={1.65} />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
