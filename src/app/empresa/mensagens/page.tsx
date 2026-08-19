import type { Metadata } from "next";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { getCompanyConversations } from "@/lib/queries/conversations";
import { ConversationList } from "@/components/chat/conversation-list";

export const metadata: Metadata = { title: "Mensagens" };

export default async function CompanyMessagesPage() {
  const { user, profile } = await requireCompanyProfile();
  const conversations = await getCompanyConversations(profile.id, user.id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mensagens</h1>
        <p className="mt-1 text-muted-foreground">
          Converse com os trabalhadores aprovados nos seus bicos.
        </p>
      </div>
      <ConversationList
        basePath="/empresa/mensagens"
        conversations={conversations.map((c) => ({
          id: c.id,
          name: c.worker.user.name,
          jobTitle: c.job.title,
          lastMessage: c.messages[0] ?? null,
          unreadCount: c.unreadCount,
        }))}
      />
    </div>
  );
}
