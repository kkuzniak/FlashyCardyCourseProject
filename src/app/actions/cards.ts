"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
  createCard,
  updateCard,
  deleteCard,
  deleteManyCards,
  createManyCards,
  getCardOwnedByUser,
} from "@/db/queries/cards";
import { getDeckWithCards } from "@/db/queries/decks";
import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";

const addCardSchema = z.object({
  deckId: z.string().min(1),
  front: z.string().min(1, "Front is required"),
  back: z.string().min(1, "Back is required"),
});

type AddCardInput = z.infer<typeof addCardSchema>;

export async function addCardAction(input: AddCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = addCardSchema.safeParse(input);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    throw new Error(`Validation failed — ${messages}`);
  }

  const { deckId, front, back } = parsed.data;

  const deck = await getDeckWithCards(deckId, userId);
  if (!deck) throw new Error("Not found");

  const card = await createCard(deckId, front, back);

  revalidatePath(`/decks/${deckId}`);

  return card;
}

const updateCardSchema = z.object({
  cardId: z.string().min(1),
  deckId: z.string().min(1),
  front: z.string().min(1, "Front is required"),
  back: z.string().min(1, "Back is required"),
});

type UpdateCardInput = z.infer<typeof updateCardSchema>;

export async function updateCardAction(input: UpdateCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = updateCardSchema.safeParse(input);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    throw new Error(`Validation failed — ${messages}`);
  }

  const { cardId, deckId, front, back } = parsed.data;

  const card = await getCardOwnedByUser(cardId, userId, deckId);
  if (!card) throw new Error("Not found");

  const updated = await updateCard(cardId, front, back);

  revalidatePath(`/decks/${deckId}`);

  return updated;
}

const deleteCardSchema = z.object({
  cardId: z.string().min(1),
  deckId: z.string().min(1),
});

type DeleteCardInput = z.infer<typeof deleteCardSchema>;

export async function deleteCardAction(input: DeleteCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = deleteCardSchema.safeParse(input);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    throw new Error(`Validation failed — ${messages}`);
  }

  const { cardId, deckId } = parsed.data;

  const card = await getCardOwnedByUser(cardId, userId, deckId);
  if (!card) throw new Error("Not found");

  await deleteCard(cardId);

  revalidatePath(`/decks/${deckId}`);
}

const deleteManyCardsSchema = z.object({
  cardIds: z.array(z.string().min(1)).min(1),
  deckId: z.string().min(1),
});

type DeleteManyCardsInput = z.infer<typeof deleteManyCardsSchema>;

export async function deleteManyCardsAction(input: DeleteManyCardsInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = deleteManyCardsSchema.safeParse(input);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    throw new Error(`Validation failed — ${messages}`);
  }

  const { cardIds, deckId } = parsed.data;

  const deck = await getDeckWithCards(deckId, userId);
  if (!deck) throw new Error("Not found");

  const ownedCardIds = new Set(deck.cards.map((c) => c.id));
  const safeIds = cardIds.filter((id) => ownedCardIds.has(id));

  await deleteManyCards(safeIds);

  revalidatePath(`/decks/${deckId}`);
}

const generateCardsSchema = z.object({
  deckId: z.string().min(1),
});

type GenerateCardsInput = z.infer<typeof generateCardsSchema>;

export async function generateCardsWithAIAction(input: GenerateCardsInput) {
  const { userId, has } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!has({ feature: "ai_flashcard_generation" })) {
    throw new Error("Upgrade to Pro to use AI flashcard generation.");
  }

  const parsed = generateCardsSchema.safeParse(input);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    throw new Error(`Validation failed — ${messages}`);
  }

  const { deckId } = parsed.data;

  const deck = await getDeckWithCards(deckId, userId);
  if (!deck) throw new Error("Not found");

  const topic = deck.description
    ? `${deck.name}: ${deck.description}`
    : deck.name;

  const { output } = await generateText({
    model: openai("gpt-4o"),
    output: Output.object({
      schema: z.object({
        cards: z.array(
          z.object({
            front: z.string(),
            back: z.string(),
          }),
        ),
      }),
    }),
    prompt: `Generate exactly 20 flashcards about the following topic: ${topic}. Each flashcard should have a clear, concise question or term on the front and a thorough answer or definition on the back.`,
  });

  const created = await createManyCards(deckId, output.cards);

  revalidatePath(`/decks/${deckId}`);

  return created;
}
