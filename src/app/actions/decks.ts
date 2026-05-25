"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { getDecksByUser, createDeck, updateDeck, deleteDeck } from "@/db/queries/decks";

const createDeckSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

type CreateDeckInput = z.infer<typeof createDeckSchema>;

export async function createDeckAction(input: CreateDeckInput) {
  const { userId, has } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = createDeckSchema.safeParse(input);
  if (!parsed.success) {
    const messages = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join(", ");
    throw new Error(`Validation failed — ${messages}`);
  }

  const hasUnlimited = has({ feature: "unlimited_decks" });
  if (!hasUnlimited) {
    const existing = await getDecksByUser(userId);
    if (existing.length >= 3) {
      throw new Error(
        "Free plan is limited to 3 decks. Upgrade to Pro for unlimited decks.",
      );
    }
  }

  const { name, description } = parsed.data;

  const deck = await createDeck(userId, name, description);
  revalidatePath("/dashboard");
  return deck;
}

const updateDeckSchema = z.object({
  deckId: z.string().min(1),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

type UpdateDeckInput = z.infer<typeof updateDeckSchema>;

export async function updateDeckAction(input: UpdateDeckInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = updateDeckSchema.safeParse(input);
  if (!parsed.success) {
    const messages = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join(", ");
    throw new Error(`Validation failed — ${messages}`);
  }

  const { deckId, name, description } = parsed.data;

  const deck = await updateDeck(deckId, userId, { name, description });
  if (!deck) throw new Error("Not found");

  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/dashboard");

  return deck;
}

const deleteDeckSchema = z.object({
  deckId: z.string().min(1),
});

type DeleteDeckInput = z.infer<typeof deleteDeckSchema>;

export async function deleteDeckAction(input: DeleteDeckInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = deleteDeckSchema.safeParse(input);
  if (!parsed.success) throw new Error("Invalid input");

  const { deckId } = parsed.data;

  const deck = await deleteDeck(deckId, userId);
  if (!deck) throw new Error("Not found");

  revalidatePath("/dashboard");
}
