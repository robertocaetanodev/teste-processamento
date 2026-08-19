import "server-only";
import { prisma } from "@/lib/db";

export async function getWorkerConversations(workerId: string) {
  const conversations = await prisma.conversation.findMany({
    where: { workerId },
    orderBy: { updatedAt: "desc" },
    include: {
      job: { select: { title: true } },
      company: { select: { companyName: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return attachUnreadCounts(conversations, workerId);
}

export async function getCompanyConversations(companyId: string, userId: string) {
  const conversations = await prisma.conversation.findMany({
    where: { companyId },
    orderBy: { updatedAt: "desc" },
    include: {
      job: { select: { title: true } },
      worker: { include: { user: { select: { name: true } } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return attachUnreadCounts(conversations, userId);
}

async function attachUnreadCounts<T extends { id: string }>(
  conversations: T[],
  currentUserId: string,
) {
  if (conversations.length === 0) return [] as (T & { unreadCount: number })[];

  const unread = await prisma.message.groupBy({
    by: ["conversationId"],
    where: {
      conversationId: { in: conversations.map((c) => c.id) },
      senderId: { not: currentUserId },
      readAt: null,
    },
    _count: true,
  });
  const unreadMap = new Map(unread.map((u) => [u.conversationId, u._count]));

  return conversations.map((c) => ({
    ...c,
    unreadCount: unreadMap.get(c.id) ?? 0,
  }));
}

export async function getConversationForUser(
  conversationId: string,
  opts: { workerId?: string; companyId?: string },
) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      job: { select: { title: true } },
      company: { select: { companyName: true } },
      worker: { include: { user: { select: { name: true } } } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!conversation) return null;
  if (opts.workerId && conversation.workerId !== opts.workerId) return null;
  if (opts.companyId && conversation.companyId !== opts.companyId) return null;

  return conversation;
}
