"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/actions/notification-actions";

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: Date;
};

export function NotificationBell({
  notifications,
  unreadCount,
}: {
  notifications: NotificationItem[];
  unreadCount: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  function handleOpenNotification(notification: NotificationItem) {
    if (!notification.read) {
      startTransition(async () => {
        await markNotificationRead(notification.id);
        router.refresh();
      });
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative" aria-label="Notificações">
          <Bell />
          {unreadCount > 0 ? (
            <Badge className="absolute -top-1.5 -right-1.5 h-5 min-w-5 justify-center rounded-full px-1 text-xs">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold">Notificações</p>
          {unreadCount > 0 ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  await markAllNotificationsRead();
                  router.refresh();
                })
              }
              className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
            >
              Marcar todas como lidas
            </button>
          ) : null}
        </div>
        <ScrollArea className="h-80">
          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              Você não tem notificações.
            </p>
          ) : (
            <ul>
              {notifications.map((n) => (
                <li key={n.id} className="border-b border-border last:border-0">
                  <Link
                    href={n.link ?? "#"}
                    onClick={() => handleOpenNotification(n)}
                    className="flex flex-col gap-1 px-4 py-3 text-sm hover:bg-accent"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      {!n.read ? (
                        <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                      ) : null}
                      {n.title}
                    </span>
                    <span className="text-muted-foreground">{n.message}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(n.createdAt, {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
