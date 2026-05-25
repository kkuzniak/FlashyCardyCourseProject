"use client";

import { useState, useTransition } from "react";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";
import { Plus, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createDeckAction } from "@/app/actions/decks";
import { UpgradeButton } from "@/components/upgrade-button";

export function CreateDeckDialog({ deckCount = 0 }: { deckCount?: number }) {
  const { has, isLoaded } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPending, startTransition] = useTransition();

  const hasUnlimited = isLoaded && has?.({ feature: "unlimited_decks" });
  const atDeckLimit = isLoaded && !hasUnlimited && deckCount >= 3;

  function handleOpenChange(value: boolean) {
    if (!isPending) {
      setOpen(value);
      if (value) {
        setName("");
        setDescription("");
      }
    }
  }

  function handleSubmit() {
    if (!name.trim()) {
      toast.error("Deck name is required.");
      return;
    }

    startTransition(async () => {
      try {
        await createDeckAction({
          name: name.trim(),
          description: description.trim() || undefined,
        });
        toast.success("Deck created!");
        setOpen(false);
      } catch {
        toast.error("Failed to create deck. Please try again.");
      }
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={!isLoaded}>
        <Plus className="mr-2 h-4 w-4" />
        New deck
      </Button>

      {atDeckLimit ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Deck limit reached
              </DialogTitle>
              <DialogDescription>
                You&apos;ve used all 3 decks included in the Free plan. Upgrade
                to Pro for unlimited decks.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <UpgradeButton />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>New deck</DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-deck-name">Name</Label>
                <Input
                  id="new-deck-name"
                  placeholder="Deck name…"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isPending}
                  autoFocus
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-deck-description">Description</Label>
                <Textarea
                  id="new-deck-description"
                  placeholder="Optional description…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  disabled={isPending}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <DialogClose render={<Button variant="outline" disabled={isPending} />}>
                Cancel
              </DialogClose>
              <Button onClick={handleSubmit} disabled={isPending}>
                {isPending ? "Creating…" : "Create deck"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
