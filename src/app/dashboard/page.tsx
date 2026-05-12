import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BookOpen, Plus, Layers } from "lucide-react";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your flashcard decks and study sessions.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New deck
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          <Layers className="h-8 w-8 opacity-40" />
          <p className="text-sm">No decks yet. Create your first one!</p>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="mb-4 text-lg font-medium tracking-tight">Recent activity</h2>
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          <BookOpen className="h-8 w-8 opacity-40" />
          <p className="text-sm">No study sessions yet. Start studying to see your progress.</p>
        </div>
      </div>
    </main>
  );
}
