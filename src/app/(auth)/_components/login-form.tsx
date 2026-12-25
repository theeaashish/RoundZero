"use client";

import { Loader2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { GitHubIcon, GoogleIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";

type AuthErrorContext = {
  error?: {
    message?: string;
  };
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

export default function LoginForm({
  redirectUrl = "/dashboard",
}: {
  redirectUrl?: string;
}) {
  const safeRedirectUrl = getSafeRedirectUrl(redirectUrl);
  const [githubPending, startGithubTransition] = useTransition();
  const [googlePending, startGoogleTransition] = useTransition();
  const isPending = githubPending || googlePending;

  function signInWithGithub() {
    startGithubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: safeRedirectUrl,
        fetchOptions: {
          onSuccess: () => {
            toast.success("Redirecting to your dashboard...");
          },
          onError: (ctx: AuthErrorContext) => {
            toast.error(ctx.error?.message || "Failed to sign in with GitHub.");
          },
        },
      });
    });
  }

  function signInWithGoogle() {
    startGoogleTransition(async () => {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: safeRedirectUrl,
        fetchOptions: {
          onSuccess: () => {
            toast.success("Redirecting to your dashboard...");
          },
          onError: (ctx: AuthErrorContext) => {
            toast.error(ctx.error?.message || "Failed to sign in with Google.");
          },
        },
      });
    });
  }

  return (
    <div className="w-full max-w-[360px] space-y-7">
      <div className="space-y-2 text-center">
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-foreground">
          Welcome back
        </h1>
        <p className="text-[14px] leading-relaxed text-muted-foreground">
          Sign in to run voice interviews, architecture practice, and scored
          reports.
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={isPending}
          className="btn-tactile-outline button-press-motion flex h-10.5 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] px-4 text-[13.5px] font-medium disabled:cursor-not-allowed"
        >
          {googlePending ? (
            <>
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
              <span>Continuing with Google...</span>
            </>
          ) : (
            <>
              <GoogleIcon className="size-[18px] shrink-0" />
              <span>Continue with Google</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={signInWithGithub}
          disabled={isPending}
          className="btn-tactile-outline button-press-motion flex h-10.5 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] px-4 text-[13.5px] font-medium disabled:cursor-not-allowed"
        >
          {githubPending ? (
            <>
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
              <span>Continuing with GitHub...</span>
            </>
          ) : (
            <>
              <GitHubIcon className="size-[18px] shrink-0" />
              <span>Continue with GitHub</span>
            </>
          )}
        </button>
      </div>

      <p className="text-center text-[12.5px] leading-relaxed text-muted-foreground">
        New accounts are created automatically on your first sign-in.
      </p>
    </div>
  );
}
