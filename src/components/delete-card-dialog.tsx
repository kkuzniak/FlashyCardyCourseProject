"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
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
import { deleteCardAction } from "@/app/actions/cards";

interface DeleteCardDialogProps {
  cardId: string;
  deckId: string;
  cardFront: string;
  className?: string;
  disabled?: boolean;
}

export function DeleteCardDialog({ cardId, deckId, cardFront, className, disabled }: DeleteCardDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteCardAction({ cardId, deckId });
        toast.success("Card deleted.");
        setOpen(false);
      } catch {
        toast.error("Failed to delete card. Please try again.");
      }
    });
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={className}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <Trash2 className="h-3.5 w-3.5" />
        Delete
      </Button>

      <Dialog open={open} onOpenChange={(value) => !isPending && setOpen(value)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete card?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the card{" "}
              <span className="font-medium text-foreground">&ldquo;{cardFront}&rdquo;</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <DialogClose render={<Button variant="outline" disabled={isPending} />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting…" : "Delete card"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
