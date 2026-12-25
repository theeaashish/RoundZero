"use client";

import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";
import {
  CheckoutIssueDialog,
  type CheckoutIssueDialogState,
} from "@/components/checkout-issue-dialog";
import * as PricingCard from "@/components/pricing-card";
import { authClient } from "@/lib/auth-client";
import {
  formatPrice,
  getPublicPlanConfigs,
  type PlanId,
} from "@/lib/billing/plan";
import { orpc, orpcClient } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";

function getPlanButtonLabel(
  planId: PlanId,
  currentPlanId?: PlanId,
  isAuthenticated?: boolean,
) {
  if (!isAuthenticated) {
    return planId === "free"
      ? "Start for free"
      : planId === "pro"
        ? "Upgrade to Pro"
        : "Upgrade to Elite";
  }

  if (currentPlanId === planId) {
    return "Current plan";
  }

  if (planId === "free") {
    return "Free plan";
  }

  if (currentPlanId === "elite" && planId === "pro") {
    return "Downgrade to Pro";
  }

  if (planId === "pro") {
    return "Upgrade to Pro";
  }

  return "Upgrade to Elite";
}

export interface PricingSectionProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  showBadge?: boolean;
}

export function PricingSection({
  title = "Simple, transparent pricing.",
  subtitle = "Start free with two mock loops each month. Upgrade when you are actively interviewing.",
  badge,
  showBadge = false,
}: PricingSectionProps = {}) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [checkoutIssue, setCheckoutIssue] =
    useState<CheckoutIssueDialogState | null>(null);
  const { data: session } = authClient.useSession();
  const { data: billingState } = useQuery({
    ...orpc.billing.getState.queryOptions({
      input: {},
      staleTime: 1000 * 60,
    }),
    enabled: !!session?.user,
  });

  const currentPlanId = billingState?.planId;

  const openCheckoutIssueDialog = (error: unknown) => {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while starting checkout.";

    if (message.includes("Stripe price ID not found")) {
      setCheckoutIssue({
        title: "Stripe mode mismatch",
        description:
          "Your current Stripe secret key and plan price IDs are from different modes.",
        detail:
          "Use test price IDs with your test secret key locally, and live price IDs with your live secret key in production.",
      });
      return;
    }

    if (message.includes("No such customer")) {
      setCheckoutIssue({
        title: "Stale Stripe customer",
        description:
          "This account is linked to a Stripe customer that does not exist in the current Stripe mode.",
        detail:
          "We can clear stale Stripe state and recreate the customer on your next checkout attempt.",
      });
      return;
    }

    setCheckoutIssue({
      title: "Unable to start checkout",
      description: message,
    });
  };

  const handleCheckout = async (planId: PlanId) => {
    if (!session?.user) {
      const callbackUrl = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      router.push(`/sign-in?callbackUrl=${callbackUrl}`);
      return;
    }

    if (currentPlanId === planId) {
      router.push("/dashboard/billing");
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

    const isDowngrade = currentPlanId === "elite" && planId === "pro";

    setLoadingPlan(planId);
    try {
      await orpcClient.billing.prepareCheckout({
        planId: targetPlan.stripePlanName,
      });

      const { data, error } = await authClient.subscription.upgrade({
        plan: targetPlan.stripePlanName,
        successUrl: `${window.location.origin}/dashboard?checkout=success`,
        cancelUrl: `${window.location.origin}/pricing?checkout=cancelled`,
        scheduleAtPeriodEnd: isDowngrade,
      });

      if (error) {
        if (error.status === 401 || error.status === 403) {
          router.push("/sign-in");
        } else {
          throw new Error(error.message || "Failed to start checkout");
        }
      } else if (data?.url) {
        window.location.assign(data.url);
      } else {
        setCheckoutIssue({
          title: "Unable to start checkout",
          description:
            "Stripe did not return a checkout URL. Please try again.",
        });
      }
    } catch (error) {
      openCheckoutIssueDialog(error);
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="w-full">
      <div className="mx-auto max-w-2xl text-center">
        {showBadge && badge && (
          <div className="mb-3 flex justify-center">
            <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-medium text-accent-700 dark:bg-accent-950/60 dark:text-accent-300">
              {badge}
            </span>
          </div>
        )}
        <h2 className="text-balance font-medium tracking-[-0.03em] leading-[1.12] text-[clamp(1.625rem,1.1rem+1.8vw,2.375rem)] text-neutral-900 dark:text-neutral-50">
          {title}
        </h2>
        {subtitle && (
          <p className="mx-auto mt-3.5 max-w-[50ch] text-pretty text-[15px] leading-[1.58] text-neutral-500 sm:text-[16.5px] dark:text-neutral-400">
            {subtitle}
          </p>
        )}
      </div>

      <div className="mx-auto mt-10 grid w-full max-w-[1060px] grid-cols-1 gap-4 sm:mt-12 md:grid-cols-3 md:items-stretch">
        {getPublicPlanConfigs().map((plan, index) => {
          const isPopular = index === 1;
          const isDisabled =
            loadingPlan !== null ||
            currentPlanId === plan.id ||
            (!!session?.user && plan.id === "free");

          return (
            <PricingCard.Card
              className="max-w-full"
              isPopular={isPopular}
              key={plan.id}
            >
              <PricingCard.Header isPopular={isPopular}>
                <PricingCard.Plan>
                  <PricingCard.PlanName isPopular={isPopular}>
                    {plan.name}
                  </PricingCard.PlanName>
                  {plan.badge && (
                    <PricingCard.Badge isPopular={isPopular}>
                      {plan.badge}
                    </PricingCard.Badge>
                  )}
                </PricingCard.Plan>
                <PricingCard.Price>
                  <PricingCard.MainPrice isPopular={isPopular}>
                    {formatPrice(plan.amountCents, plan.currency)}
                  </PricingCard.MainPrice>
                  <PricingCard.Period isPopular={isPopular}>
                    {plan.id === "free" ? "/forever" : `/${plan.interval}`}
                  </PricingCard.Period>
                </PricingCard.Price>
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleCheckout(plan.id)}
                  className={cn(
                    "button-press-motion inline-flex h-9.5 w-full cursor-pointer items-center justify-center rounded-[10px] px-4 text-[13.5px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 disabled:cursor-not-allowed",
                    isPopular ? "btn-tactile-primary" : "btn-tactile-outline",
                  )}
                >
                  {loadingPlan === plan.id
                    ? "Redirecting…"
                    : getPlanButtonLabel(
                        plan.id,
                        currentPlanId,
                        !!session?.user,
                      )}
                </button>
              </PricingCard.Header>

              <PricingCard.Body>
                <PricingCard.Description isPopular={isPopular}>
                  {plan.description}
                </PricingCard.Description>
                <PricingCard.List>
                  {plan.features.map((item) => (
                    <PricingCard.ListItem isPopular={isPopular} key={item}>
                      <Check
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          isPopular
                            ? "text-blue-400"
                            : "text-accent-600 dark:text-accent-400",
                        )}
                        strokeWidth={2}
                      />
                      <span>{item}</span>
                    </PricingCard.ListItem>
                  ))}
                </PricingCard.List>
              </PricingCard.Body>
            </PricingCard.Card>
          );
        })}
      </div>

      <p className="mt-7 text-center text-[12.5px] text-neutral-500 dark:text-neutral-400">
        Cancel anytime from billing settings. All prices in USD.
      </p>

      <CheckoutIssueDialog
        issue={checkoutIssue}
        open={!!checkoutIssue}
        onOpenChange={(open) => {
          if (!open) {
            setCheckoutIssue(null);
          }
        }}
      />
    </div>
  );
}
