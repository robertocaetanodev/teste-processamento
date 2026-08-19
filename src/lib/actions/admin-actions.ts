"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { notify } from "@/lib/notifications";
import type { ActionResult } from "@/lib/actions/auth-actions";

export async function toggleUserBlockAction(
  userId: string,
): Promise<ActionResult> {
  const admin = await requireRole("ADMIN");
  if (admin.id === userId) {
    return { error: "Você não pode bloquear sua própria conta." };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "Usuário não encontrado." };

  const nextStatus = user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { status: nextStatus } });
    await notify(
      {
        userId,
        type: nextStatus === "BLOCKED" ? "ACCOUNT_BLOCKED" : "ACCOUNT_UNBLOCKED",
        title: nextStatus === "BLOCKED" ? "Conta bloqueada" : "Conta desbloqueada",
        message:
          nextStatus === "BLOCKED"
            ? "Sua conta foi bloqueada pela administração da plataforma."
            : "Sua conta foi desbloqueada e você já pode acessar a plataforma normalmente.",
      },
      tx,
    );
  });

  revalidatePath("/admin/usuarios");
  return { success: true };
}

export async function adminArchiveJobAction(jobId: string): Promise<ActionResult> {
  await requireRole("ADMIN");

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return { error: "Bico não encontrado." };

  await prisma.job.update({ where: { id: jobId }, data: { status: "ARCHIVED" } });
  revalidatePath("/admin/vagas");
  return { success: true };
}

export async function resolveReportAction(
  reportId: string,
  status: "RESOLVED" | "DISMISSED",
  note: string,
): Promise<ActionResult> {
  const admin = await requireRole("ADMIN");

  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) return { error: "Denúncia não encontrada." };

  await prisma.$transaction(async (tx) => {
    await tx.report.update({
      where: { id: reportId },
      data: {
        status,
        resolvedById: admin.id,
        resolutionNote: note || null,
      },
    });

    await notify(
      {
        userId: report.reporterId,
        type: "REPORT_RESOLVED",
        title: "Sua denúncia foi analisada",
        message:
          status === "RESOLVED"
            ? "Sua denúncia foi analisada e uma ação foi tomada."
            : "Sua denúncia foi analisada e não foram encontradas violações.",
      },
      tx,
    );
  });

  revalidatePath("/admin/denuncias");
  return { success: true };
}
