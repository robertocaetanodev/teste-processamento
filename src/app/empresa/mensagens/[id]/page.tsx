import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { getConversationForUser } from "@/lib/queries/conversations";
import { ChatThread } from "@/components/chat/chat-thread";

export const metadata: Metadata = { title: "Conversa" };

export default async function CompanyConversationPage({
  params,
}: PageProps<"/empresa/mensagens/[id]">) {
  const { id } = await params;
  const { user, profile } = await requireCompanyProfile();

  const conversation = await getConversationForUser(id, { companyId: profile.id });
  if (!conversation) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">{conversation.worker.user.name}</h1>
        <p className="text-sm text-muted-foreground">{conversation.job.title}</p>
      </div>
      <ChatThread
        conversationId={conversation.id}
        currentUserId={user.id}
        messages={conversation.messages}
      />
    </div>
  );
}
