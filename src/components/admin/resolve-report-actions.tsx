"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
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
import { resolveReportAction } from "@/lib/actions/admin-actions";

export function ResolveReportActions({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  function resolve(status: "RESOLVED" | "DISMISSED") {
    startTransition(async () => {
      const result = await resolveReportAction(reportId, status, note);
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Denúncia atualizada.");
        setOpen(false);
        router.refresh();
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Analisar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Analisar denúncia</DialogTitle>
          <DialogDescription>
            Registre uma nota (opcional) e defina o resultado da análise.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Nota da análise (opcional)"
        />
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" disabled={isPending} onClick={() => resolve("DISMISSED")}>
            {isPending ? <Loader2 className="animate-spin" /> : null}
            Arquivar sem ação
          </Button>
          <Button disabled={isPending} onClick={() => resolve("RESOLVED")}>
            {isPending ? <Loader2 className="animate-spin" /> : null}
            Marcar como resolvida
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
