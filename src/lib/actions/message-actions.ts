"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { notify } from "@/lib/notifications";
import type { ActionResult } from "@/lib/actions/auth-actions";

async function loadConversationForUser(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      company: { select: { userId: true, companyName: true } },
      worker: { select: { userId: true } },
      job: { select: { title: true } },
    },
  });
  if (!conversation) return null;
  if (conversation.company.userId !== userId && conversation.worker.userId !== userId) {
    return null;
  }
  return conversation;
}

export async function sendMessageAction(
  conversationId: string,
  content: string,
): Promise<ActionResult> {
  const user = await requireUser();

  const trimmed = content.trim();
  if (!trimmed) return { error: "Digite uma mensagem." };
  if (trimmed.length > 2000) return { error: "Mensagem muito longa." };

  const conversation = await loadConversationForUser(conversationId, user.id);
  if (!conversation) return { error: "Conversa não encontrada." };

  const recipientUserId =
    conversation.company.userId === user.id
      ? conversation.worker.userId
      : conversation.company.userId;

  await prisma.$transaction(async (tx) => {
    await tx.message.create({
      data: { conversationId, senderId: user.id, content: trimmed },
    });
    await tx.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });
    await notify(
      {
        userId: recipientUserId,
        type: "NEW_MESSAGE",
        title: "Nova mensagem",
        message: `Você recebeu uma nova mensagem sobre "${conversation.job.title}".`,
        link:
          conversation.company.userId === recipientUserId
            ? `/empresa/mensagens/${conversationId}`
            : `/trabalhador/mensagens/${conversationId}`,
      },
      tx,
    );
  });

  revalidatePath(`/trabalhador/mensagens/${conversationId}`);
  revalidatePath(`/empresa/mensagens/${conversationId}`);
  return { success: true };
}

export async function markConversationReadAction(conversationId: string) {
  const user = await requireUser();

  const conversation = await loadConversationForUser(conversationId, user.id);
  if (!conversation) return;

  await prisma.message.updateMany({
    where: { conversationId, senderId: { not: user.id }, readAt: null },
    data: { readAt: new Date() },
  });

  revalidatePath("/", "layout");
}
