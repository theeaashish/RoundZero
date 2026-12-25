import type { Route } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import LoginForm from "../_components/login-form";

export const metadata = {
  title: "Sign in | RoundZero",
  description:
    "Sign in to RoundZero to run voice mock interviews and system design practice.",
};

function getSafeRedirectUrl(raw?: string): string {
  if (
    !raw ||
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.includes("\\")
  ) {
    return "/dashboard";
  }
  return raw;
}

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; callbackUrl?: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const resolvedSearchParams = await searchParams;
  const redirectUrl = getSafeRedirectUrl(
    resolvedSearchParams?.redirect || resolvedSearchParams?.callbackUrl,
  );

  if (session) {
    redirect(redirectUrl as Route);
  }

  return <LoginForm redirectUrl={redirectUrl} />;
}
