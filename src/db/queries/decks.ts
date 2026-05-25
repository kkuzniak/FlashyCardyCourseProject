import { db } from "@/lib/db";
import { decks, cards } from "@/db/schema";
import { eq, count, and } from "drizzle-orm";

export async function createDeck(
  userId: string,
  name: string,
  description?: string,
) {
  const [deck] = await db
    .insert(decks)
    .values({ userId, name, description })
    .returning();
  return deck;
}

export async function updateDeck(
  deckId: string,
  userId: string,
  data: { name: string; description?: string },
) {
  const [updated] = await db
    .update(decks)
    .set({ name: data.name, description: data.description ?? null, updatedAt: new Date() })
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .returning();
  return updated ?? null;
}

export async function getDecksByUser(userId: string) {
  return db
    .select({
      id: decks.id,
      name: decks.name,
      description: decks.description,
      createdAt: decks.createdAt,
      updatedAt: decks.updatedAt,
      cardCount: count(cards.id),
    })
    .from(decks)
    .leftJoin(cards, eq(cards.deckId, decks.id))
    .where(eq(decks.userId, userId))
    .groupBy(decks.id, decks.name, decks.description, decks.createdAt, decks.updatedAt)
    .orderBy(decks.createdAt);
}

export async function deleteDeck(deckId: string, userId: string) {
  const [deleted] = await db
    .delete(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .returning();
  return deleted ?? null;
}

export async function getDeckWithCards(deckId: string, userId: string) {
  const deck = await db.query.decks.findFirst({
    where: (decks, { and, eq }) =>
      and(eq(decks.id, deckId), eq(decks.userId, userId)),
    with: { cards: { orderBy: (cards, { desc }) => [desc(cards.updatedAt)] } },
  });
  return deck ?? null;
}
