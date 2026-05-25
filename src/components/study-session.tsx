"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  Eye,
} from "lucide-react";
import type { Card } from "@/db/schema";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface StudySessionProps {
  deckId: string;
  deckName: string;
  initialCards: Card[];
}

export function StudySession({ deckId, deckName, initialCards }: StudySessionProps) {
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const current = cards[index];
  const total = cards.length;
  const progress = total === 0 ? 100 : Math.round(((index + 1) / total) * 100);

  const flip = useCallback(() => setIsFlipped((v) => !v), []);

  const goNext = useCallback(() => {
    if (index >= total - 1) {
      setIsComplete(true);
    } else {
      setIndex((i) => i + 1);
      setIsFlipped(false);
    }
  }, [index, total]);

  const goPrev = useCallback(() => {
    if (index > 0) {
      setIndex((i) => i - 1);
      setIsFlipped(false);
    }
  }, [index]);

  const restart = useCallback((shouldShuffle = false) => {
    setCards(shouldShuffle ? shuffleArray(initialCards) : initialCards);
    setIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
  }, [initialCards]);

  useEffect(() => {
    if (isComplete) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === " ") { e.preventDefault(); flip(); }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isComplete, flip, goNext, goPrev]);

  if (isComplete) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
        <Link
          href={`/decks/${deckId}`}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to deck
        </Link>

        <div className="mt-10 flex flex-col items-center gap-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500/15">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Session complete!</h1>
            <p className="mt-2 text-muted-foreground">
              You reviewed all {total} {total === 1 ? "card" : "cards"} in{" "}
              <span className="font-medium text-foreground">{deckName}</span>.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => restart(false)}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Restart
            </Button>
            <Button onClick={() => restart(true)}>
              <Shuffle className="mr-2 h-4 w-4" />
              Shuffle & restart
            </Button>
          </div>
          <Link
            href={`/decks/${deckId}`}
            className={buttonVariants({ variant: "ghost" })}
          >
            Back to deck
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href={`/decks/${deckId}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to deck
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => restart(true)}
          className="text-muted-foreground"
        >
          <Shuffle className="mr-1.5 h-3.5 w-3.5" />
          Shuffle
        </Button>
      </div>

      <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{deckName}</span>
        <span>
          {index + 1} / {total}
        </span>
      </div>
      <Progress value={progress} className="mb-6 h-1.5" />

      {/* Flashcard */}
      <div
        className="relative h-72 w-full cursor-pointer select-none sm:h-80"
        style={{ perspective: "1200px" }}
        onClick={flip}
      >
        <div
          className="relative h-full w-full transition-transform duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border bg-card p-8 text-center shadow-sm"
            style={{ backfaceVisibility: "hidden" }}
          >
            <Badge variant="secondary" className="mb-4 text-xs font-normal">
              Front
            </Badge>
            <p className="text-xl font-medium leading-snug">{current.front}</p>
            <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Eye className="h-3.5 w-3.5" />
              Click to reveal answer
            </p>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border bg-card p-8 text-center shadow-sm"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <Badge variant="secondary" className="mb-4 text-xs font-normal">
              Back
            </Badge>
            <p className="text-xl font-medium leading-snug">{current.back}</p>
            <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
              <RotateCcw className="h-3.5 w-3.5" />
              Click to flip back
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={goPrev}
          disabled={index === 0}
          className="flex-1"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        <Button
          size="lg"
          onClick={goNext}
          className="flex-1"
        >
          {index === total - 1 ? "Finish" : "Next"}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        <kbd className="rounded border border-border px-1 py-0.5 font-mono text-[10px]">Space</kbd> flip
        &nbsp;·&nbsp;
        <kbd className="rounded border border-border px-1 py-0.5 font-mono text-[10px]">←</kbd>
        <kbd className="rounded border border-border px-1 py-0.5 font-mono text-[10px]">→</kbd> navigate
      </p>
    </main>
  );
}
