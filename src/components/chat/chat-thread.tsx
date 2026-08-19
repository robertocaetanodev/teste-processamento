"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  markConversationReadAction,
  sendMessageAction,
} from "@/lib/actions/message-actions";

export type ChatMessage = {
  id: string;
  content: string;
  createdAt: Date;
  senderId: string;
  readAt: Date | null;
};

export function ChatThread({
  conversationId,
  currentUserId,
  messages,
}: {
  conversationId: string;
  currentUserId: string;
  messages: ChatMessage[];
}) {
  const router = useRouter();
  const [content, setContent] = React.useState("");
  const [isPending, startTransition] = React.useTransition();
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    markConversationReadAction(conversationId);
  }, [conversationId]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  React.useEffect(() => {
    const interval = setInterval(() => router.refresh(), 6000);
    return () => clearInterval(interval);
  }, [router]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = content.trim();
    if (!value) return;
    setContent("");
    startTransition(async () => {
      const result = await sendMessageAction(conversationId, value);
      if ("error" in result) {
        setContent(value);
      }
      router.refresh();
    });
  }

  return (
    <div className="flex h-[calc(100svh-14rem)] flex-col rounded-lg border border-border bg-card">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Envie a primeira mensagem para iniciar a conversa.
          </p>
        ) : (
          messages.map((m) => {
            const isMine = m.senderId === currentUserId;
            return (
              <div key={m.id} className={cn("flex", isMine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3.5 py-2 text-sm",
                    isMine
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground",
                  )}
                >
                  <p className="whitespace-pre-line">{m.content}</p>
                  <p
                    className={cn(
                      "mt-1 text-[11px] opacity-70",
                      isMine ? "text-primary-foreground" : "text-muted-foreground",
                    )}
                  >
                    {formatDistanceToNow(m.createdAt, { addSuffix: true, locale: ptBR })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border p-3">
        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escreva uma mensagem..."
          aria-label="Escreva uma mensagem"
        />
        <Button type="submit" size="icon" disabled={isPending || !content.trim()} aria-label="Enviar">
          {isPending ? <Loader2 className="animate-spin" /> : <Send />}
        </Button>
      </form>
    </div>
  );
}
