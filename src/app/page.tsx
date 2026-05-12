import Link from "next/link";
import { Show, SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { BookOpen, Brain, Layers, Zap } from "lucide-react";

const features = [
  {
    icon: Layers,
    title: "Organized Decks",
    description: "Create and manage flashcard decks by topic, subject, or any category you like.",
  },
  {
    icon: Brain,
    title: "Spaced Repetition",
    description: "Study smarter with an algorithm that shows you cards at the optimal moment.",
  },
  {
    icon: Zap,
    title: "Quick Sessions",
    description: "Jump into a focused study session in seconds — no setup required.",
  },
  {
    icon: BookOpen,
    title: "Track Progress",
    description: "See your improvement over time with clear stats on every deck.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs text-muted-foreground">
          <Zap className="h-3 w-3" />
          Learn faster with flashcards
        </div>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Master anything with{" "}
          <span className="text-primary">FlashyCardy</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Create flashcard decks, study with spaced repetition, and track your
          progress — all in one place. Free to use, no credit card required.
        </p>

        <Show when="signed-out">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <SignUpButton mode="modal">
              <Button size="lg">Get started for free</Button>
            </SignUpButton>
            <SignInButton mode="modal">
              <Button size="lg" variant="outline">Sign in</Button>
            </SignInButton>
          </div>
        </Show>

        <Show when="signed-in">
          <Button size="lg" render={<Link href="/dashboard" />}>
            Go to Dashboard
          </Button>
        </Show>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
