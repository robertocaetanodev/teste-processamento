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
import {
  applyToJobAction,
  withdrawApplicationAction,
} from "@/lib/actions/application-actions";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import type { ApplicationStatus } from "@/generated/prisma/enums";

export function ApplyButton({
  jobId,
  jobTitle,
  existingStatus,
  existingApplicationId,
}: {
  jobId: string;
  jobTitle: string;
  existingStatus?: ApplicationStatus;
  existingApplicationId?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  if (existingStatus === "PENDING" && existingApplicationId) {
    return (
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-warning/20 px-3 py-1 text-sm font-medium text-warning-foreground">
          Candidatura pendente
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const result = await withdrawApplicationAction(existingApplicationId);
              if ("error" in result) {
                toast.error(result.error);
              } else {
                toast.success("Candidatura retirada.");
                router.refresh();
              }
            })
          }
        >
          {isPending ? <Loader2 className="animate-spin" /> : null}
          Retirar candidatura
        </Button>
      </div>
    );
  }

  if (existingStatus && existingStatus !== "WITHDRAWN") {
    return (
      <span className="inline-flex rounded-full bg-secondary px-3 py-1.5 text-sm font-medium">
        Status: {APPLICATION_STATUS_LABELS[existingStatus]}
      </span>
    );
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="lg" disabled={isPending}>
          {isPending ? <Loader2 className="animate-spin" /> : null}
          Quero pegar este bico
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar candidatura</AlertDialogTitle>
          <AlertDialogDescription>
            Você está se candidatando para &quot;{jobTitle}&quot;. O
            contratante será notificado e poderá aprovar ou recusar sua
            candidatura.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const result = await applyToJobAction(jobId);
                if ("error" in result) {
                  toast.error(result.error);
                } else {
                  toast.success("Candidatura enviada com sucesso!");
                  router.refresh();
                }
              })
            }
          >
            {isPending ? <Loader2 className="animate-spin" /> : null}
            Confirmar candidatura
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
