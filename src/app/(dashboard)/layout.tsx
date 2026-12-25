import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { auth } from "@/lib/auth";

export const metadata = {
  title: "Dashboard | RoundZero",
  description: "Manage your interviews and track your progress",
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in?error=session");
  }

  return (
    <SidebarProvider
      style={{ "--sidebar-width": "14.5rem" } as CSSProperties}
      className="h-svh max-h-svh overflow-hidden bg-sidebar"
    >
      <AppSidebar />
      <SidebarInset className="min-h-0 overflow-hidden bg-background md:m-2 md:ms-0 md:rounded-[14px] md:border md:border-border/70 md:shadow-none">
        <DashboardHeader />

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scroll-pt-12">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
