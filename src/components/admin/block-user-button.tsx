"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toggleUserBlockAction } from "@/lib/actions/admin-actions";

export function BlockUserButton({
  userId,
  userName,
  isBlocked,
}: {
  userId: string;
  userName: string;
  isBlocked: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant={isBlocked ? "outline" : "destructive"} disabled={isPending}>
          {isPending ? <Loader2 className="animate-spin" /> : null}
          {isBlocked ? "Desbloquear" : "Bloquear"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isBlocked ? "Desbloquear usuário" : "Bloquear usuário"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isBlocked
              ? `${userName} poderá acessar a plataforma novamente.`
              : `${userName} não poderá mais acessar a plataforma até ser desbloqueado.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const result = await toggleUserBlockAction(userId);
                if ("error" in result) {
                  toast.error(result.error);
                } else {
                  toast.success("Ação realizada com sucesso.");
                  router.refresh();
                }
              })
            }
          >
            Confirmar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
