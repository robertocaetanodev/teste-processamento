import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export type ConversationListItem = {
  id: string;
  name: string;
  jobTitle: string;
  lastMessage?: { content: string; createdAt: Date } | null;
  unreadCount: number;
};

export function ConversationList({
  conversations,
  basePath,
}: {
  conversations: ConversationListItem[];
  basePath: string;
}) {
  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={MessageCircle}
        title="Nenhuma conversa ainda"
        description="As conversas aparecem aqui após a aprovação de uma candidatura."
      />
    );
  }

  return (
    <div className="space-y-2">
      {conversations.map((c) => (
        <Link key={c.id} href={`${basePath}/${c.id}`}>
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {initials(c.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-medium">{c.name}</p>
                  {c.lastMessage ? (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDistanceToNow(c.lastMessage.createdAt, {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  ) : null}
                </div>
                <p className="truncate text-sm text-muted-foreground">{c.jobTitle}</p>
                {c.lastMessage ? (
                  <p className="truncate text-sm text-muted-foreground">
                    {c.lastMessage.content}
                  </p>
                ) : null}
              </div>
              {c.unreadCount > 0 ? (
                <Badge className="shrink-0 rounded-full">{c.unreadCount}</Badge>
              ) : null}
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
