"use client";

import { useTransition } from "react";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { generateCardsWithAIAction } from "@/app/actions/cards";
import { UpgradeButton } from "@/components/upgrade-button";

interface GenerateCardsButtonProps {
  deckId: string;
  deckName?: string | null;
  deckDescription?: string | null;
}

export function GenerateCardsButton({
  deckId,
  deckName,
  deckDescription,
}: GenerateCardsButtonProps) {
  const { has, isLoaded } = useAuth();
  const [isPending, startTransition] = useTransition();

  const hasAiFeature = isLoaded && has?.({ feature: "ai_flashcard_generation" });

  const missingFields = [
    !deckName && "title",
    !deckDescription && "description",
  ].filter(Boolean);

  const isMissingInfo = hasAiFeature && missingFields.length > 0;

  function handleClick() {
    startTransition(async () => {
      try {
        const cards = await generateCardsWithAIAction({ deckId });
        toast.success(`Generated ${cards.length} cards with AI`);
      } catch {
        toast.error("Failed to generate cards. Please try again.");
      }
    });
  }

  if (!isLoaded) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Sparkles className="h-3.5 w-3.5" />
        Generate with AI
      </Button>
    );
  }

  if (!hasAiFeature) {
    return (
      <Tooltip>
        <TooltipTrigger>
          <UpgradeButton variant="outline" size="sm" className="w-auto">
            <Sparkles className="h-3.5 w-3.5" />
            Generate with AI
          </UpgradeButton>
        </TooltipTrigger>
        <TooltipContent>
          <p>AI card generation is a Pro feature. Click to upgrade.</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  if (isMissingInfo) {
    return (
      <Tooltip>
        <TooltipTrigger>
          <Button variant="outline" size="sm" disabled>
            <Sparkles className="h-3.5 w-3.5" />
            Generate with AI
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            Add a {missingFields.join(" and ")} to your deck before generating
            cards with AI.
          </p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} disabled={isPending}>
      <Sparkles className="h-3.5 w-3.5" />
      {isPending ? "Generating…" : "Generate with AI"}
    </Button>
  );
}
