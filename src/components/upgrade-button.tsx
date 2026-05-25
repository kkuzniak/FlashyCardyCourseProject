"use client";

import type { ComponentProps, ReactNode } from "react";
import { useAuth, SignUpButton } from "@clerk/nextjs";
import { CheckoutButton, usePlans } from "@clerk/nextjs/experimental";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PlanPeriod = "month" | "annual";

type UpgradeButtonProps = {
  planPeriod?: PlanPeriod;
  className?: string;
  children?: ReactNode;
} & Pick<ComponentProps<typeof Button>, "variant" | "size">;

function ProCheckoutButton({
  planPeriod,
  className,
  variant,
  size,
  children = "Upgrade to Pro",
}: Required<Pick<UpgradeButtonProps, "planPeriod">> &
  Omit<UpgradeButtonProps, "planPeriod">) {
  const { data: plans, isLoading } = usePlans();
  const proPlan = plans?.find((p) => p.slug === "pro");

  if (!proPlan) {
    return (
      <Button
        className={cn("w-full", className)}
        variant={variant}
        size={size}
        disabled={isLoading}
      >
        {isLoading ? "Loading…" : children}
      </Button>
    );
  }

  return (
    <CheckoutButton planId={proPlan.id} planPeriod={planPeriod}>
      <Button className={cn("w-full", className)} variant={variant} size={size}>
        {children}
      </Button>
    </CheckoutButton>
  );
}

export function UpgradeButton({
  planPeriod = "month",
  className,
  variant,
  size,
  children = "Upgrade to Pro",
}: UpgradeButtonProps) {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <Button className={cn("w-full", className)} variant={variant} size={size} disabled>
        {children}
      </Button>
    );
  }

  if (isSignedIn) {
    return (
      <ProCheckoutButton
        planPeriod={planPeriod}
        className={className}
        variant={variant}
        size={size}
      >
        {children}
      </ProCheckoutButton>
    );
  }

  return (
    <SignUpButton mode="modal" forceRedirectUrl="/pricing">
      <Button className={cn("w-full", className)} variant={variant} size={size}>
        Get started
      </Button>
    </SignUpButton>
  );
}