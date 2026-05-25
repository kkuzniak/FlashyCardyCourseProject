import { db } from "@/lib/db";
import { cards, decks } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";

export async function getCardOwnedByUser(
  cardId: string,
  userId: string,
  deckId?: string,
) {
  const conditions = [eq(cards.id, cardId), eq(decks.userId, userId)];
  if (deckId) {
    conditions.push(eq(cards.deckId, deckId));
  }

  const [card] = await db
    .select({
      id: cards.id,
      deckId: cards.deckId,
      front: cards.front,
      back: cards.back,
      createdAt: cards.createdAt,
      updatedAt: cards.updatedAt,
    })
    .from(cards)
    .innerJoin(decks, eq(cards.deckId, decks.id))
    .where(and(...conditions))
    .limit(1);

  return card ?? null;
}

export async function createCard(deckId: string, front: string, back: string) {
  const [card] = await db
    .insert(cards)
    .values({ deckId, front, back })
    .returning();
  return card;
}

export async function updateCard(cardId: string, front: string, back: string) {
  const [card] = await db
    .update(cards)
    .set({ front, back, updatedAt: new Date() })
    .where(eq(cards.id, cardId))
    .returning();
  return card;
}

export async function deleteCard(cardId: string) {
  await db.delete(cards).where(eq(cards.id, cardId));
}

export async function deleteManyCards(cardIds: string[]) {
  if (cardIds.length === 0) return;
  await db.delete(cards).where(inArray(cards.id, cardIds));
}

export async function createManyCards(
  deckId: string,
  cardList: { front: string; back: string }[],
) {
  return db
    .insert(cards)
    .values(cardList.map((c) => ({ deckId, front: c.front, back: c.back })))
    .returning();
}
