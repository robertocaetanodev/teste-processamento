"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  archiveJobAction,
  closeJobAction,
  deleteJobAction,
  pauseJobAction,
  reactivateJobAction,
} from "@/lib/actions/job-actions";
import type { JobStatus } from "@/generated/prisma/enums";

type ConfirmAction = {
  title: string;
  description: string;
  run: () => Promise<{ error: string } | { success: true }>;
};

export function JobStatusActions({
  jobId,
  status,
  hasApplications,
}: {
  jobId: string;
  status: JobStatus;
  hasApplications: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [confirmAction, setConfirmAction] = React.useState<ConfirmAction | null>(null);

  function run(action: ConfirmAction["run"]) {
    startTransition(async () => {
      const result = await action();
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Ação realizada com sucesso.");
        router.refresh();
      }
      setConfirmAction(null);
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" disabled={isPending} aria-label="Mais ações">
            {isPending ? <Loader2 className="animate-spin" /> : <MoreVertical />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/empresa/vagas/${jobId}/editar`}>Editar</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {status === "PUBLISHED" ? (
            <DropdownMenuItem onClick={() => run(() => pauseJobAction(jobId))}>
              Pausar
            </DropdownMenuItem>
          ) : null}
          {status === "PAUSED" ? (
            <DropdownMenuItem onClick={() => run(() => reactivateJobAction(jobId))}>
              Reativar
            </DropdownMenuItem>
          ) : null}
          {status === "PUBLISHED" || status === "PAUSED" ? (
            <DropdownMenuItem
              onClick={() =>
                setConfirmAction({
                  title: "Encerrar bico",
                  description:
                    "Ao encerrar, o bico deixará de aparecer nas buscas. Esta ação pode ser revertida arquivando o bico depois.",
                  run: () => closeJobAction(jobId),
                })
              }
            >
              Encerrar
            </DropdownMenuItem>
          ) : null}
          {status === "CLOSED" || status === "CANCELLED" ? (
            <DropdownMenuItem onClick={() => run(() => archiveJobAction(jobId))}>
              Arquivar
            </DropdownMenuItem>
          ) : null}
          {!hasApplications ? (
            <DropdownMenuItem
              variant="destructive"
              onClick={() =>
                setConfirmAction({
                  title: "Excluir bico",
                  description:
                    "Esta ação é permanente e não pode ser desfeita. O bico será removido definitivamente.",
                  run: () => deleteJobAction(jobId),
                })
              }
            >
              Excluir
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={!!confirmAction} onOpenChange={(open) => !open && setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmAction?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmAction?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={() => confirmAction && run(confirmAction.run)}
            >
              {isPending ? <Loader2 className="animate-spin" /> : null}
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
