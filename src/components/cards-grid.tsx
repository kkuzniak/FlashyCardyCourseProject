"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Trash2, CheckSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EditCardDialog } from "@/components/edit-card-dialog";
import { DeleteCardDialog } from "@/components/delete-card-dialog";
import { deleteManyCardsAction } from "@/app/actions/cards";

interface CardItem {
  id: string;
  front: string;
  back: string;
}

interface CardsGridProps {
  cards: CardItem[];
  deckId: string;
}

export function CardsGrid({ cards, deckId }: CardsGridProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();

  function toggleSelecting() {
    setIsSelecting((prev) => !prev);
    setSelectedIds(new Set());
  }

  function toggleCard(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function selectAll() {
    setSelectedIds(new Set(cards.map((c) => c.id)));
  }

  function handleBulkDelete() {
    const cardIds = Array.from(selectedIds);
    if (cardIds.length === 0) return;

    startTransition(async () => {
      try {
        await deleteManyCardsAction({ cardIds, deckId });
        toast.success(`${cardIds.length} ${cardIds.length === 1 ? "card" : "cards"} deleted.`);
        setIsSelecting(false);
        setSelectedIds(new Set());
      } catch {
        toast.error("Failed to delete cards. Please try again.");
      }
    });
  }

  const allSelected = selectedIds.size === cards.length && cards.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleSelecting}
          disabled={isPending}
        >
          {isSelecting ? (
            <>
              <X className="h-3.5 w-3.5" />
              Cancel
            </>
          ) : (
            <>
              <CheckSquare className="h-3.5 w-3.5" />
              Select
            </>
          )}
        </Button>

        {isSelecting && (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={selectAll}
              disabled={allSelected || isPending}
            >
              Select all
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={selectedIds.size === 0 || isPending}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {isPending
                ? "Deleting…"
                : `Delete${selectedIds.size > 0 ? ` (${selectedIds.size})` : ""}`}
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const isChecked = selectedIds.has(card.id);
          return (
            <Card
              key={card.id}
              className={`flex flex-col transition-all ${
                isSelecting ? "cursor-pointer" : ""
              } ${
                isSelecting && isChecked
                  ? "ring-2 ring-primary border-primary"
                  : ""
              }`}
              onClick={isSelecting ? () => toggleCard(card.id) : undefined}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Front
                </CardTitle>
                <p className="text-base">{card.front}</p>
              </CardHeader>
              <CardContent className="flex-1 border-t pt-4">
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Back
                </p>
                <p className="text-base">{card.back}</p>
              </CardContent>
              <CardFooter className="gap-2 border-t pt-4">
                <EditCardDialog
                  cardId={card.id}
                  deckId={deckId}
                  initialFront={card.front}
                  initialBack={card.back}
                  className="flex-1"
                  disabled={isSelecting}
                />
                <DeleteCardDialog
                  cardId={card.id}
                  deckId={deckId}
                  cardFront={card.front}
                  className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
                  disabled={isSelecting}
                />
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
