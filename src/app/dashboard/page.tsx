import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getDecksByUser } from "@/db/queries/decks";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Layers, Sparkles, Zap } from "lucide-react";
import { CreateDeckDialog } from "@/components/create-deck-dialog";
import { DeleteDeckDialog } from "@/components/delete-deck-dialog";
import { UpgradeButton } from "@/components/upgrade-button";

export default async function DashboardPage() {
  const { userId, has } = await auth();
  if (!userId) redirect("/");

  const userDecks = await getDecksByUser(userId);
  const hasUnlimited = has({ feature: "unlimited_decks" });
  const atDeckLimit = !hasUnlimited && userDecks.length >= 3;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your flashcard decks and study sessions.
          </p>
        </div>
        <CreateDeckDialog deckCount={userDecks.length} />
      </div>

      {!hasUnlimited && (
        <div className="mb-8 rounded-xl border bg-card px-5 py-4">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm font-semibold">Free plan</p>
                <Badge variant="secondary" className="text-xs">
                  {userDecks.length} / 3 decks used
                </Badge>
              </div>
              <Progress
                value={(userDecks.length / 3) * 100}
                className="h-2 mb-3"
              />
              <p className="text-xs text-muted-foreground mb-3">
                You&apos;ve used{" "}
                <span className="font-medium text-foreground">
                  {userDecks.length} of 3
                </span>{" "}
                decks on your Free plan.{" "}
                {atDeckLimit
                  ? "You've hit the limit — upgrade to keep creating."
                  : "Upgrade anytime for unlimited decks and more."}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Zap className="h-3 w-3 text-yellow-500" />
                  Unlimited decks
                </span>
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-purple-400" />
                  AI flashcard generation
                </span>
              </div>
            </div>
            <div className="shrink-0 sm:w-44">
              <UpgradeButton />
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {userDecks.length === 0 ? (
          <Card className="border-dashed sm:col-span-2 lg:col-span-3">
            <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center text-muted-foreground">
              <Layers className="h-8 w-8 opacity-40" />
              <p className="text-sm">No decks yet. Create your first one!</p>
            </CardContent>
          </Card>
        ) : (
          userDecks.map((deck) => (
            <div key={deck.id} className="group relative">
              <Link
                href={`/decks/${deck.id}`}
                className="absolute inset-0 z-0 rounded-xl"
                aria-label={deck.name}
              />
              <Card className="flex h-full flex-col transition-colors group-hover:bg-muted/50 min-h-44">
                <CardHeader className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-snug">
                      {deck.name}
                    </CardTitle>
                    <Badge variant="secondary" className="shrink-0">
                      {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
                    </Badge>
                  </div>
                  {deck.description && (
                    <CardDescription className="mt-1 line-clamp-2">
                      {deck.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardFooter className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    Updated{" "}
                    {new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }).format(new Date(deck.updatedAt))}
                  </span>
                  <div className="relative z-10">
                    <DeleteDeckDialog deckId={deck.id} deckName={deck.name} />
                  </div>
                </CardFooter>
              </Card>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
