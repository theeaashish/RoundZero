"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Check, ExternalLink, Loader2, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CheckoutIssueDialog,
  type CheckoutIssueDialogState,
} from "@/components/checkout-issue-dialog";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import {
  formatPrice,
  getPublicPlanConfigs,
  type PlanId,
} from "@/lib/billing/plan";
import { orpc, orpcClient } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";

type ActionName =
  | "checkout-pro"
  | "checkout-elite"
  | "cancel"
  | "restore"
  | "portal"
  | null;

type SubscriptionClient = typeof authClient.subscription & {
  billingPortal?: (input: {
    returnUrl: string;
  }) => Promise<{ data?: { url?: string }; error?: { message?: string } }>;
  createBillingPortal?: (input: {
    returnUrl: string;
  }) => Promise<{ data?: { url?: string }; error?: { message?: string } }>;
};

function formatDate(date: Date | null | undefined) {
  if (!date) {
    return "—";
  }

  return format(new Date(date), "MMM d, yyyy");
}

function getStatusPresentation(status?: string, hasPendingCancel?: boolean) {
  if (hasPendingCancel) {
    return { label: "Ends soon", dotClass: "bg-amber-500" };
  }
  if (!status) {
    return { label: "Free", dotClass: "bg-muted-foreground/50" };
  }
  const normalized = status.toLowerCase();
  if (normalized === "active" || normalized === "trialing") {
    return {
      label: normalized === "trialing" ? "Trial" : "Active",
      dotClass: "bg-emerald-500",
    };
  }
  if (normalized === "past_due" || normalized === "unpaid") {
    return { label: "Past due", dotClass: "bg-rose-500" };
  }
  return {
    label:
      status.replaceAll("_", " ").charAt(0).toUpperCase() +
      status.replaceAll("_", " ").slice(1),
    dotClass: "bg-muted-foreground/50",
  };
}

function getPaidPlanActionLabel(
  targetPlanId: Exclude<PlanId, "free">,
  currentPlanId?: PlanId,
) {
  if (currentPlanId === targetPlanId) {
    return "Current plan";
  }

  if (currentPlanId === "elite" && targetPlanId === "pro") {
    return "Switch to Pro";
  }

  if (targetPlanId === "elite") {
    return "Upgrade to Elite";
  }

  return "Upgrade to Pro";
}

function getSafeRedirectUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    if (
      parsed.protocol === "http:" &&
      parsed.origin === window.location.origin
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export default function BillingPage() {
  const queryClient = useQueryClient();
  const [activeAction, setActiveAction] = useState<ActionName>(null);
  const [checkoutIssue, setCheckoutIssue] =
    useState<CheckoutIssueDialogState | null>(null);
  const {
    data: billingState,
    isPending: isLoading,
    isLoadingError,
    isFetching,
    refetch,
  } = useQuery(
    orpc.billing.getState.queryOptions({
      meta: { suppressErrorToast: true },
      input: {},
      staleTime: 1000 * 30,
    }),
  );

  const subscriptionClient = authClient.subscription as SubscriptionClient;

  const refreshBillingState = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: orpc.billing.getState.queryKey({ input: {} }),
    });
  }, [queryClient]);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setActiveAction(null);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (!checkout) {
      return;
    }

    if (checkout === "success") {
      toast.success("Subscription updated.");
      void refreshBillingState();
    } else if (checkout === "cancelled") {
      toast.info("Checkout was cancelled. No charges were made.");
    }

    params.delete("checkout");
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [refreshBillingState]);

  const openCheckoutIssueDialog = (error: unknown) => {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while starting checkout.";

    if (message.includes("Stripe price ID not found")) {
      setCheckoutIssue({
        title: "Plan temporarily unavailable",
        description: "Checkout is not available for this plan right now.",
        detail: "Please try again shortly or contact support if this persists.",
      });
      return;
    }

    if (message.includes("No such customer")) {
      setCheckoutIssue({
        title: "Billing profile needs a refresh",
        description:
          "We could not locate your payment profile for this checkout attempt.",
        detail:
          "Please try starting checkout again. If the issue persists, contact support.",
      });
      return;
    }

    setCheckoutIssue({
      title: "Unable to start checkout",
      description:
        "We could not start checkout right now. Please try again in a moment.",
    });
  };

  const startCheckout = async (planId: Exclude<PlanId, "free">) => {
    if (!billingState) {
      return;
    }

    const targetPlan = getPublicPlanConfigs().find(
      (plan) => plan.id === planId,
    );
    if (!targetPlan?.stripePlanName) {
      setCheckoutIssue({
        title: "Checkout unavailable",
        description: "Unable to start checkout for this plan.",
      });
      return;
    }

    const isDowngrade = billingState.planId === "elite" && planId === "pro";
    const actionName = planId === "pro" ? "checkout-pro" : "checkout-elite";
    setActiveAction(actionName);

    try {
      await orpcClient.billing.prepareCheckout({
        planId: targetPlan.stripePlanName,
      });

      const { data, error } = await authClient.subscription.upgrade({
        plan: targetPlan.stripePlanName,
        successUrl: `${window.location.origin}/dashboard/billing?checkout=success`,
        cancelUrl: `${window.location.origin}/dashboard/billing?checkout=cancelled`,
        scheduleAtPeriodEnd: isDowngrade,
      });

      if (error) {
        throw new Error(error.message || "Failed to start checkout");
      }

      if (data?.url) {
        const safeUrl = getSafeRedirectUrl(data.url);
        if (!safeUrl) {
          setCheckoutIssue({
            title: "Unable to start checkout",
            description:
              "Received an invalid checkout redirect URL. Please try again.",
          });
          return;
        }
        window.location.assign(safeUrl);
        return;
      }

      setCheckoutIssue({
        title: "Unable to start checkout",
        description: "Stripe did not return a checkout URL. Please try again.",
      });
    } catch (error) {
      openCheckoutIssueDialog(error);
    } finally {
      setActiveAction(null);
    }
  };

  const openBillingPortal = async () => {
    setActiveAction("portal");

    try {
      const portalHandler =
        subscriptionClient.billingPortal ??
        subscriptionClient.createBillingPortal;

      if (!portalHandler) {
        throw new Error("Billing portal is not available in this client.");
      }

      const { data, error } = await portalHandler({
        returnUrl: `${window.location.origin}/dashboard/billing`,
      });

      if (error) {
        throw new Error(error.message || "Unable to open billing portal");
      }

      if (data?.url) {
        const safeUrl = getSafeRedirectUrl(data.url);
        if (!safeUrl) {
          toast.error("Received an invalid billing portal URL.");
          return;
        }
        window.location.assign(safeUrl);
        return;
      }

      toast.error("Billing portal did not return a redirect URL.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to open billing portal.",
      );
    } finally {
      setActiveAction(null);
    }
  };

  const cancelSubscription = async () => {
    setActiveAction("cancel");

    try {
      const { data, error } = await authClient.subscription.cancel({
        returnUrl: `${window.location.origin}/dashboard/billing`,
      });

      if (error) {
        throw new Error(error.message || "Unable to start cancellation flow");
      }

      if (data?.url) {
        const safeUrl = getSafeRedirectUrl(data.url);
        if (!safeUrl) {
          toast.error("Received an invalid cancellation URL.");
          setActiveAction(null);
          return;
        }
        window.location.href = safeUrl;
        return;
      }

      await refreshBillingState();
      toast.success("Subscription scheduled to end after this billing cycle.");
      setActiveAction(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to cancel subscription.",
      );
      setActiveAction(null);
    }
  };

  const restoreSubscription = async () => {
    setActiveAction("restore");

    try {
      const { error } = await authClient.subscription.restore({});

      if (error) {
        throw new Error(error.message || "Unable to restore subscription");
      }

      await refreshBillingState();
      toast.success("Subscription restored.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to restore subscription.",
      );
    } finally {
      setActiveAction(null);
    }
  };

  if (isLoadingError) {
    return (
      <div className="mx-auto w-full max-w-[1080px] space-y-6 px-4 py-7 sm:px-6 md:py-9">
        <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-foreground">
          Billing
        </h1>
        <DashboardQueryError
          title="Could not load billing details"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      </div>
    );
  }

  const plans = getPublicPlanConfigs();
  const paidPlans = plans.filter(
    (plan): plan is (typeof plans)[number] & { id: "pro" | "elite" } =>
      plan.id !== "free",
  );
  const subscription = billingState?.subscription;
  const hasPendingCancel = Boolean(subscription?.cancelAtPeriodEnd);
  const status = getStatusPresentation(subscription?.status, hasPendingCancel);
  const isBusy = activeAction !== null;

  const usageUsed = billingState?.usage.used ?? 0;
  const usageLimit = billingState?.usage.limit ?? 0;
  const usagePercent =
    billingState && !billingState.usage.isUnlimited && usageLimit > 0
      ? Math.min(100, Math.round((usageUsed / usageLimit) * 100))
      : 0;

  return (
    <>
      <div className="mx-auto w-full max-w-[1080px] space-y-8 px-4 py-7 sm:px-6 md:py-9">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-foreground">
              Billing
            </h1>
            <p className="text-[14px] text-muted-foreground">
              Your subscription, interview usage, and Stripe payment settings.
            </p>
          </div>

          {subscription ? (
            <button
              type="button"
              onClick={openBillingPortal}
              disabled={isBusy}
              className="btn-tactile-outline button-press-motion inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[9px] px-3.5 text-[13.5px] font-medium disabled:cursor-not-allowed"
            >
              {activeAction === "portal" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ExternalLink className="size-3.5 text-muted-foreground" />
              )}
              Manage in Stripe
            </button>
          ) : null}
        </header>

        {/* Active plan summary + hairline metrics */}
        <section className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                {isLoading ? (
                  <Skeleton className="h-6 w-28" />
                ) : (
                  <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
                    {billingState?.plan.name ?? "Free"}
                  </h2>
                )}
                {isLoading ? (
                  <Skeleton className="h-5 w-12 rounded-full" />
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-medium text-foreground">
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        status.dotClass,
                      )}
                    />
                    {status.label}
                  </span>
                )}
              </div>
              <p className="text-[13.5px] text-muted-foreground">
                {isLoading
                  ? "Loading subscription details…"
                  : billingState?.plan.id === "free"
                    ? "No active paid subscription."
                    : `${formatPrice(
                        subscription?.amountCents ??
                          billingState?.plan.amountCents ??
                          0,
                        subscription?.currency ??
                          billingState?.plan.currency ??
                          "usd",
                      )} per ${subscription?.billingInterval ?? billingState?.plan.interval ?? "month"}${
                        hasPendingCancel
                          ? ` · ends ${formatDate(subscription?.cancelAt ?? subscription?.periodEnd)}`
                          : ""
                      }`}
              </p>
            </div>

            {subscription ? (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {hasPendingCancel ? (
                  <button
                    type="button"
                    onClick={restoreSubscription}
                    disabled={isBusy}
                    className="btn-tactile-primary button-press-motion inline-flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium disabled:cursor-not-allowed"
                  >
                    {activeAction === "restore" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="size-3.5" />
                    )}
                    Restore plan
                  </button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={cancelSubscription}
                    disabled={isBusy}
                    className="h-8.5 rounded-[8px] px-3 text-[13px] font-medium text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    {activeAction === "cancel" ? (
                      <Loader2 className="me-1.5 size-3.5 animate-spin" />
                    ) : null}
                    Cancel plan
                  </Button>
                )}
              </div>
            ) : null}
          </div>

          <div className="grid divide-y divide-border/70 border-t border-border/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="space-y-2 p-5">
              <p className="text-[12.5px] font-medium text-muted-foreground">
                Monthly usage
              </p>
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-[22px] font-semibold tracking-[-0.025em] text-foreground">
                  {isLoading
                    ? "—"
                    : billingState?.usage.isUnlimited
                      ? "Unlimited"
                      : usageUsed}
                </span>
                {!isLoading && !billingState?.usage.isUnlimited ? (
                  <span className="text-[13px] text-muted-foreground">
                    of {usageLimit} loops
                  </span>
                ) : null}
              </div>
              {isLoading ? (
                <Skeleton className="h-1.5 w-full rounded-full" />
              ) : !billingState?.usage.isUnlimited ? (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out",
                      usagePercent >= 90 ? "bg-rose-500" : "bg-primary",
                    )}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
              ) : (
                <p className="text-[12.5px] text-muted-foreground">
                  No monthly session cap
                </p>
              )}
            </div>

            <div className="space-y-1.5 p-5">
              <p className="text-[12.5px] font-medium text-muted-foreground">
                Usage resets
              </p>
              <p className="text-[18px] font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                {isLoading ? "—" : formatDate(billingState?.usage.windowEnd)}
              </p>
              <p className="text-[12.5px] text-muted-foreground">
                Current metering window
              </p>
            </div>

            <div className="space-y-1.5 p-5">
              <p className="text-[12.5px] font-medium text-muted-foreground">
                Billing period
              </p>
              <p className="text-[15px] font-semibold tracking-[-0.015em] text-foreground tabular-nums">
                {isLoading
                  ? "—"
                  : subscription
                    ? `${formatDate(subscription.periodStart)} – ${formatDate(subscription.periodEnd)}`
                    : "Free tier"}
              </p>
              <p className="text-[12.5px] text-muted-foreground">
                {isLoading
                  ? "Loading billing period…"
                  : subscription
                    ? hasPendingCancel
                      ? "Scheduled not to renew"
                      : "Renews automatically"
                    : "Upgrade anytime for more loops"}
              </p>
            </div>
          </div>

          {billingState?.plan.features?.length ? (
            <div className="border-t border-border/70 bg-muted/35 px-5 py-4 sm:px-6">
              <p className="mb-3 text-[12.5px] font-medium text-muted-foreground">
                Included in {billingState.plan.name}
              </p>
              <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {billingState.plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-[13.5px] text-foreground"
                  >
                    <Check
                      className="mt-0.5 size-3.5 shrink-0 text-primary"
                      strokeWidth={2.2}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {/* Plan comparison */}
        <section className="space-y-4">
          <div className="space-y-0.5">
            <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
              Available plans
            </h2>
            <p className="text-[13.5px] text-muted-foreground">
              Switch plans anytime. Downgrades apply at the end of your current
              cycle.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {paidPlans.map((plan) => {
              const isCurrent = billingState?.planId === plan.id;
              const isElite = plan.id === "elite";
              const isLoadingThis = activeAction === `checkout-${plan.id}`;

              return (
                <article
                  key={plan.id}
                  className={cn(
                    "flex flex-col rounded-[16px] border bg-card p-6",
                    isCurrent ? "border-foreground/25" : "border-border/80",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
                          {plan.name}
                        </h3>
                        {isCurrent ? (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[11.5px] font-medium text-foreground">
                            Current
                          </span>
                        ) : plan.badge ? (
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11.5px] font-medium text-primary">
                            {plan.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[13.5px] text-muted-foreground">
                        {plan.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-baseline gap-1 tabular-nums">
                    <span className="text-[30px] font-semibold tracking-[-0.03em] text-foreground">
                      {formatPrice(plan.amountCents, plan.currency)}
                    </span>
                    <span className="text-[13.5px] text-muted-foreground">
                      / {plan.interval}
                    </span>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5 border-t border-border/60 pt-5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-[13.5px] text-muted-foreground"
                      >
                        <Check
                          className="mt-0.5 size-3.5 shrink-0 text-foreground/70"
                          strokeWidth={2}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    disabled={isCurrent || !billingState || isBusy}
                    onClick={() => startCheckout(plan.id)}
                    className={cn(
                      "button-press-motion mt-6 inline-flex h-9.5 w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] px-4 text-[13.5px] font-medium disabled:cursor-not-allowed",
                      isCurrent
                        ? "border border-border/70 bg-muted/60 text-muted-foreground"
                        : isElite
                          ? "btn-tactile-primary"
                          : "btn-tactile-outline",
                    )}
                  >
                    {isLoadingThis ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}
                    {getPaidPlanActionLabel(plan.id, billingState?.planId)}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <CheckoutIssueDialog
        issue={checkoutIssue}
        open={Boolean(checkoutIssue)}
        onOpenChange={(open) => {
          if (!open) {
            setCheckoutIssue(null);
          }
        }}
      />
    </>
  );
}
