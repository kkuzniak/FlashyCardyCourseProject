import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getDeckWithCards } from "@/db/queries/decks";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AddCardDialog } from "@/components/add-card-dialog";
import { EditDeckDialog } from "@/components/edit-deck-dialog";
import { CardsGrid } from "@/components/cards-grid";
import { ArrowLeft, CalendarDays, Layers, PlayCircle, StickyNote } from "lucide-react";
import { GenerateCardsButton } from "@/components/generate-cards-button";

export default async function DeckPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/");

  const { deckId } = await params;
  const deck = await getDeckWithCards(deckId, userId);

  if (!deck) notFound();

  const cardCount = deck.cards.length;

  const createdAt = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(deck.createdAt));

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to dashboard
      </Link>

      <div className="mt-6 rounded-xl border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight truncate">
              {deck.name}
            </h1>
            {deck.description ? (
              <p className="mt-1.5 text-sm text-muted-foreground">
                {deck.description}
              </p>
            ) : (
              <p className="mt-1.5 text-sm text-muted-foreground/50 italic">
                No description
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <GenerateCardsButton
              deckId={deckId}
              deckName={deck.name}
              deckDescription={deck.description}
            />
            <Separator orientation="vertical" className="h-6" />
            <EditDeckDialog
              deckId={deckId}
              initialName={deck.name}
              initialDescription={deck.description}
            />
            <AddCardDialog deckId={deckId} />
          </div>
        </div>

        <Separator className="my-5" />

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Layers className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Cards</p>
              <p className="text-sm font-medium">
                {cardCount} {cardCount === 1 ? "card" : "cards"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Created</p>
              <p className="text-sm font-medium">{createdAt}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          {cardCount > 0 ? (
            <Link
              href={`/decks/${deckId}/study`}
              className={buttonVariants({ size: "lg", className: "w-full" })}
            >
              <PlayCircle className="h-5 w-5" />
              Start Study Session
            </Link>
          ) : (
            <Button className="w-full" size="lg" disabled>
              <PlayCircle className="h-5 w-5" />
              Start Study Session
            </Button>
          )}
        </div>
      </div>

      <div className="mt-8">
        {deck.cards.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center text-muted-foreground">
              <StickyNote className="h-8 w-8 opacity-40" />
              <p className="text-sm">
                No cards yet. Add your first card to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <CardsGrid cards={deck.cards} deckId={deckId} />
        )}
      </div>
    </main>
  );
}
