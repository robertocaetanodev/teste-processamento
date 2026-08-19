"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { canTransitionWork } from "@/lib/domain/transitions";
import type { ActionResult } from "@/lib/actions/auth-actions";

async function loadOwnedWork(workId: string, companyId: string) {
  const work = await prisma.work.findUnique({
    where: { id: workId },
    include: { job: true, worker: true },
  });
  if (!work || work.companyId !== companyId) return null;
  return work;
}

export async function startWorkAction(workId: string): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const work = await loadOwnedWork(workId, profile.id);
  if (!work) return { error: "Bico não encontrado." };
  if (!canTransitionWork(work.status, "IN_PROGRESS")) {
    return { error: "Este bico não pode ser iniciado no status atual." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.work.update({
      where: { id: workId },
      data: { status: "IN_PROGRESS", startedAt: new Date() },
    });

    await notify(
      {
        userId: work.worker.userId,
        type: "JOB_STARTED",
        title: "Bico iniciado",
        message: `O bico "${work.job.title}" foi marcado como iniciado.`,
        link: "/trabalhador/meus-bicos?tab=andamento",
      },
      tx,
    );
  });

  revalidatePath("/empresa/vagas");
  revalidatePath("/trabalhador/meus-bicos");
  return { success: true };
}

export async function completeWorkAction(workId: string): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const work = await loadOwnedWork(workId, profile.id);
  if (!work) return { error: "Bico não encontrado." };
  if (!canTransitionWork(work.status, "COMPLETED")) {
    return { error: "Este bico precisa estar em andamento para ser concluído." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.work.update({
      where: { id: workId },
      data: { status: "COMPLETED", completedAt: new Date() },
    });

    await tx.workerProfile.update({
      where: { id: work.workerId },
      data: { completedJobsCount: { increment: 1 } },
    });

    await notify(
      {
        userId: work.worker.userId,
        type: "JOB_COMPLETED",
        title: "Bico concluído",
        message: `O bico "${work.job.title}" foi concluído. Em breve você poderá ser avaliado.`,
        link: "/trabalhador/meus-bicos?tab=concluidos",
      },
      tx,
    );
  });

  revalidatePath("/empresa/vagas");
  revalidatePath("/trabalhador/meus-bicos");
  return { success: true };
}

export async function cancelWorkAction(
  workId: string,
  reason: string,
): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const work = await loadOwnedWork(workId, profile.id);
  if (!work) return { error: "Bico não encontrado." };
  if (!canTransitionWork(work.status, "CANCELLED")) {
    return { error: "Não é possível cancelar um bico já concluído ou cancelado." };
  }
  if (!reason.trim()) {
    return { error: "Informe o motivo do cancelamento." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.work.update({
      where: { id: workId },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelReason: reason.trim(),
      },
    });

    await tx.application.update({
      where: { id: work.applicationId },
      data: { status: "CANCELLED" },
    });

    await notify(
      {
        userId: work.worker.userId,
        type: "JOB_CANCELLED",
        title: "Bico cancelado",
        message: `O bico "${work.job.title}" foi cancelado pelo contratante.`,
        link: "/trabalhador/meus-bicos",
      },
      tx,
    );
  });

  revalidatePath("/empresa/vagas");
  revalidatePath("/trabalhador/meus-bicos");
  return { success: true };
}
