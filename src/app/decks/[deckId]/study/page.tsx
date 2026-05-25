import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getDeckWithCards } from "@/db/queries/decks";
import { StudySession } from "@/components/study-session";

export default async function StudyPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/");

  const { deckId } = await params;
  const deck = await getDeckWithCards(deckId, userId);

  if (!deck) notFound();
  if (deck.cards.length === 0) redirect(`/decks/${deckId}`);

  return (
    <StudySession
      deckId={deckId}
      deckName={deck.name}
      initialCards={deck.cards}
    />
  );
}
