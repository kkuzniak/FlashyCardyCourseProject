"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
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
import { updateCardAction } from "@/app/actions/cards";

interface EditCardDialogProps {
  cardId: string;
  deckId: string;
  initialFront: string;
  initialBack: string;
  className?: string;
  disabled?: boolean;
}

export function EditCardDialog({
  cardId,
  deckId,
  initialFront,
  initialBack,
  className,
  disabled,
}: EditCardDialogProps) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState(initialFront);
  const [back, setBack] = useState(initialBack);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(value: boolean) {
    if (!isPending) {
      setOpen(value);
      if (value) {
        setFront(initialFront);
        setBack(initialBack);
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
        await updateCardAction({ cardId, deckId, front: front.trim(), back: back.trim() });
        toast.success("Card updated successfully!");
        setOpen(false);
      } catch {
        toast.error("Failed to update card. Please try again.");
      }
    });
  }

  return (
    <>
      <Button variant="outline" size="sm" className={className} disabled={disabled} onClick={() => setOpen(true)}>
        <Pencil className="mr-1.5 h-3.5 w-3.5" />
        Edit
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit card</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="card-front">Front</Label>
              <Textarea
                id="card-front"
                placeholder="Question or term…"
                value={front}
                onChange={(e) => setFront(e.target.value)}
                rows={3}
                disabled={isPending}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="card-back">Back</Label>
              <Textarea
                id="card-back"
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
              {isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
