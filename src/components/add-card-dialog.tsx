"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addCardAction } from "@/app/actions/cards";

interface AddCardDialogProps {
  deckId: string;
}

export function AddCardDialog({ deckId }: AddCardDialogProps) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(value: boolean) {
    if (!isPending) {
      setOpen(value);
      if (!value) {
        setFront("");
        setBack("");
      }
    }
  }

  function handleSubmit() {
    if (!front.trim() || !back.trim()) {
      toast.error("Both front and back are required.");
      return;
    }

    startTransition(async () => {
      try {
        await addCardAction({ deckId, front: front.trim(), back: back.trim() });
        toast.success("Card added successfully!");
        setOpen(false);
        setFront("");
        setBack("");
      } catch {
        toast.error("Failed to add card. Please try again.");
      }
    });
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-3.5 w-3.5" />
        Add card
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a new card</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="front">Front</Label>
              <Textarea
                id="front"
                placeholder="Question or term…"
                value={front}
                onChange={(e) => setFront(e.target.value)}
                rows={3}
                disabled={isPending}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="back">Back</Label>
              <Textarea
                id="back"
                placeholder="Answer or definition…"
                value={back}
                onChange={(e) => setBack(e.target.value)}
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
              {isPending ? "Adding…" : "Add card"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
