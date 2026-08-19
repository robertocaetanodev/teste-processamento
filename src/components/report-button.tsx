"use client";

import * as React from "react";
import { toast } from "sonner";
import { Flag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createReportAction } from "@/lib/actions/report-actions";
import type { ReportTargetType } from "@/generated/prisma/enums";

export function ReportButton({
  targetType,
  targetId,
  targetUserId,
}: {
  targetType: ReportTargetType;
  targetId: string;
  targetUserId?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  function submit() {
    startTransition(async () => {
      const result = await createReportAction(
        targetType,
        targetId,
        targetUserId ?? null,
        { reason },
      );
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Denúncia enviada. Nossa equipe irá analisar.");
        setOpen(false);
        setReason("");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Flag />
          Denunciar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Denunciar conteúdo</DialogTitle>
          <DialogDescription>
            Conte o que está errado. Nossa equipe irá analisar sua denúncia.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Descreva o motivo da denúncia"
          rows={4}
        />
        <DialogFooter>
          <Button disabled={isPending || reason.trim().length < 10} onClick={submit}>
            {isPending ? <Loader2 className="animate-spin" /> : null}
            Enviar denúncia
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
