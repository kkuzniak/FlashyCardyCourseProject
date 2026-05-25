import { PricingCards } from "@/components/pricing-cards";

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Simple, transparent pricing
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Start for free. Upgrade when you need more.
        </p>
      </div>
      <PricingCards />
      <p className="mt-12 text-center text-xs text-muted-foreground">
        Prices are shown in USD and exclude applicable taxes. By subscribing you agree to our{" "}
        <a href="/terms" className="underline underline-offset-2 hover:text-foreground">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline underline-offset-2 hover:text-foreground">
          Privacy Policy
        </a>
        . You may cancel your subscription at any time. Cancellations take effect at the end of the current billing period. We do not offer refunds for partial periods.
      </p>
    </main>
  );
}
