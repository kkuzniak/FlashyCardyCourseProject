"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { usePlans } from "@clerk/nextjs/experimental";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UpgradeButton } from "@/components/upgrade-button";

type Period = "month" | "annual";

const FREE_FEATURES = [
  "Up to 3 flashcard decks",
  "Unlimited cards per deck",
  "Study mode with progress tracking",
  "Create, edit & delete cards",
];

const PRO_FEATURES = [
  "Unlimited flashcard decks",
  "Unlimited cards per deck",
  "Study mode with progress tracking",
  "Create, edit & delete cards",
  "AI flashcard generation",
  "Priority support",
];

function PeriodToggle({
  period,
  onChange,
  savingsPct,
}: {
  period: Period;
  onChange: (p: Period) => void;
  savingsPct: number | null;
}) {
  return (
    <div className="flex items-center justify-center gap-1 rounded-lg border border-border bg-muted p-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange("month")}
        className={
          period === "month"
            ? "bg-background text-foreground shadow-sm hover:bg-background"
            : "text-muted-foreground hover:text-foreground"
        }
      >
        Monthly
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange("annual")}
        className={
          period === "annual"
            ? "bg-background text-foreground shadow-sm hover:bg-background"
            : "text-muted-foreground hover:text-foreground"
        }
      >
        Yearly
        {savingsPct !== null && savingsPct > 0 && (
          <Badge variant="secondary" className="text-xs">
            Save {savingsPct}%
          </Badge>
        )}
      </Button>
    </div>
  );
}

function ProPrice({ period }: { period: Period }) {
  const { data: plans } = usePlans();
  const proPlan = plans?.find((p) => p.slug === "pro");

  if (!proPlan) {
    return (
      <div className="pt-2">
        <span className="text-4xl font-bold">—</span>
      </div>
    );
  }

  const monthly = proPlan.fee;
  const annualMonthly = proPlan.annualMonthlyFee;
  const displayed = period === "annual" && annualMonthly ? annualMonthly : monthly;

  if (!displayed) return null;

  return (
    <div className="pt-2">
      <span className="text-4xl font-bold">
        {displayed.currencySymbol}{displayed.amountFormatted}
      </span>
      <span className="text-muted-foreground"> / month</span>
      {period === "annual" && (
        <p className="mt-1 text-xs text-muted-foreground">Billed annually</p>
      )}
    </div>
  );
}

function useSavingsPct() {
  const { data: plans } = usePlans();
  const proPlan = plans?.find((p) => p.slug === "pro");
  if (!proPlan?.fee || !proPlan.annualFee) return null;
  const monthlyTotal = proPlan.fee.amount * 12;
  const annualTotal = proPlan.annualFee.amount;
  return Math.round((1 - annualTotal / monthlyTotal) * 100);
}

export function PricingCards() {
  const [period, setPeriod] = useState<Period>("annual");
  const savingsPct = useSavingsPct();
  const { has, isLoaded } = useAuth();
  const isPro = isLoaded && has?.({ feature: "unlimited_decks" });

  return (
    <div className="flex flex-col items-center gap-8">
      <PeriodToggle period={period} onChange={setPeriod} savingsPct={savingsPct} />

      <div className="grid w-full gap-8 sm:grid-cols-2 sm:items-stretch">
        {/* Free Plan */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Free</CardTitle>
              {isLoaded && !isPro && (
                <Badge variant="secondary">Current plan</Badge>
              )}
            </div>
            <CardDescription>Everything you need to get started.</CardDescription>
            <div className="pt-2">
              <span className="text-4xl font-bold">$0</span>
              <span className="text-muted-foreground"> / month</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1">
            <ul className="space-y-3">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" render={<Link href="/dashboard" />}>
              Go to Dashboard
            </Button>
          </CardFooter>
        </Card>

        {/* Pro Plan */}
        <Card className="flex flex-col border-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Pro</CardTitle>
              {isPro ? (
                <Badge>Current plan</Badge>
              ) : (
                <Badge>Most popular</Badge>
              )}
            </div>
            <CardDescription>For serious learners who want it all.</CardDescription>
            <ProPrice period={period} />
          </CardHeader>
          <CardContent className="flex-1">
            <ul className="space-y-3">
              {PRO_FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            {isPro ? (
              <Button className="w-full" disabled>
                Current plan
              </Button>
            ) : (
              <UpgradeButton planPeriod={period} />
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
