"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cancelWorkAction, completeWorkAction, startWorkAction } from "@/lib/actions/work-actions";
import { createReviewAction } from "@/lib/actions/review-actions";
import { cn } from "@/lib/utils";
import type { WorkStatus } from "@/generated/prisma/enums";

export function WorkActionsRow({
  workId,
  status,
  hasReview,
}: {
  workId: string;
  status: WorkStatus;
  hasReview: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [cancelReason, setCancelReason] = React.useState("");

  function run(action: () => Promise<{ error: string } | { success: true }>) {
    startTransition(async () => {
      const result = await action();
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Ação realizada com sucesso.");
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "SCHEDULED" ? (
        <Button size="sm" disabled={isPending} onClick={() => run(() => startWorkAction(workId))}>
          {isPending ? <Loader2 className="animate-spin" /> : null}
          Iniciar bico
        </Button>
      ) : null}

      {status === "IN_PROGRESS" ? (
        <Button size="sm" disabled={isPending} onClick={() => run(() => completeWorkAction(workId))}>
          {isPending ? <Loader2 className="animate-spin" /> : null}
          Concluir bico
        </Button>
      ) : null}

      {status === "COMPLETED" && !hasReview ? (
        <ReviewDialog workId={workId} />
      ) : null}

      {status === "SCHEDULED" || status === "IN_PROGRESS" ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant="outline" disabled={isPending}>
              Cancelar
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancelar bico</AlertDialogTitle>
              <AlertDialogDescription>
                Informe o motivo do cancelamento. O trabalhador será notificado.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Motivo do cancelamento"
            />
            <AlertDialogFooter>
              <AlertDialogCancel>Voltar</AlertDialogCancel>
              <AlertDialogAction
                disabled={isPending || !cancelReason.trim()}
                onClick={() => run(() => cancelWorkAction(workId, cancelReason))}
              >
                {isPending ? <Loader2 className="animate-spin" /> : null}
                Confirmar cancelamento
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </div>
  );
}

function ReviewDialog({ workId }: { workId: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [rating, setRating] = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  function submit() {
    if (rating < 1) {
      toast.error("Selecione uma nota de 1 a 5.");
      return;
    }
    startTransition(async () => {
      const result = await createReviewAction(workId, { rating, comment });
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Avaliação enviada!");
        setOpen(false);
        router.refresh();
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Star />
          Avaliar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Avaliar trabalhador</DialogTitle>
          <DialogDescription>
            Sua avaliação ajuda outros contratantes e fortalece a reputação
            do trabalhador na plataforma.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} estrela(s)`}
              className="p-1"
            >
              <Star
                className={cn(
                  "size-7 transition-colors",
                  n <= rating ? "fill-warning text-warning" : "text-muted-foreground",
                )}
              />
            </button>
          ))}
        </div>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Comentário (opcional)"
        />
        <DialogFooter>
          <Button disabled={isPending} onClick={submit}>
            {isPending ? <Loader2 className="animate-spin" /> : null}
            Enviar avaliação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
