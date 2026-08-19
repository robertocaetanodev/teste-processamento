import type { Metadata } from "next";
import { requireWorkerProfile } from "@/lib/auth-guards";
import { getWorkerConversations } from "@/lib/queries/conversations";
import { ConversationList } from "@/components/chat/conversation-list";

export const metadata: Metadata = { title: "Mensagens" };

export default async function WorkerMessagesPage() {
  const { profile } = await requireWorkerProfile();
  const conversations = await getWorkerConversations(profile.id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mensagens</h1>
        <p className="mt-1 text-muted-foreground">
          Converse com contratantes sobre seus bicos.
        </p>
      </div>
      <ConversationList
        basePath="/trabalhador/mensagens"
        conversations={conversations.map((c) => ({
          id: c.id,
          name: c.company.companyName,
          jobTitle: c.job.title,
          lastMessage: c.messages[0] ?? null,
          unreadCount: c.unreadCount,
        }))}
      />
    </div>
  );
}
