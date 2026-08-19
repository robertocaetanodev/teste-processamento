"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyProfile, requireWorkerProfile } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { canTransitionApplication } from "@/lib/domain/transitions";
import type { ActionResult } from "@/lib/actions/auth-actions";

export async function applyToJobAction(jobId: string): Promise<ActionResult> {
  const { profile } = await requireWorkerProfile();

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return { error: "Bico não encontrado." };
  if (job.status !== "PUBLISHED") {
    return { error: "Este bico não está mais disponível para candidatura." };
  }

  const existing = await prisma.application.findUnique({
    where: { jobId_workerId: { jobId, workerId: profile.id } },
  });
  if (existing) {
    return { error: "Você já se candidatou a este bico." };
  }

  const approvedCount = await prisma.application.count({
    where: { jobId, status: "APPROVED" },
  });
  if (approvedCount >= job.positions) {
    return { error: "Todas as vagas deste bico já foram preenchidas." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.application.create({
      data: { jobId, workerId: profile.id, status: "PENDING" },
    });

    const company = await tx.companyProfile.findUniqueOrThrow({
      where: { id: job.companyId },
      select: { userId: true },
    });

    await notify(
      {
        userId: company.userId,
        type: "APPLICATION_SUBMITTED",
        title: "Nova candidatura recebida",
        message: `Um candidato se inscreveu para "${job.title}".`,
        link: `/empresa/vagas/${job.id}/candidaturas`,
      },
      tx,
    );
  });

  revalidatePath(`/trabalhador/vagas/${jobId}`);
  revalidatePath("/trabalhador/meus-bicos");
  revalidatePath(`/empresa/vagas/${jobId}/candidaturas`);
  return { success: true };
}

export async function withdrawApplicationAction(
  applicationId: string,
): Promise<ActionResult> {
  const { profile } = await requireWorkerProfile();

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });
  if (!application || application.workerId !== profile.id) {
    return { error: "Candidatura não encontrada." };
  }
  if (!canTransitionApplication(application.status, "WITHDRAWN")) {
    return { error: "Só é possível retirar candidaturas pendentes." };
  }

  await prisma.application.update({
    where: { id: applicationId },
    data: { status: "WITHDRAWN", decidedAt: new Date() },
  });

  revalidatePath("/trabalhador/meus-bicos");
  return { success: true };
}

export async function approveApplicationAction(
  applicationId: string,
): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: true, worker: true },
  });
  if (!application || application.job.companyId !== profile.id) {
    return { error: "Candidatura não encontrada." };
  }
  if (!canTransitionApplication(application.status, "APPROVED")) {
    return { error: "Esta candidatura já foi avaliada." };
  }

  const approvedCount = await prisma.application.count({
    where: { jobId: application.jobId, status: "APPROVED" },
  });
  if (approvedCount >= application.job.positions) {
    return { error: "Todas as vagas deste bico já foram preenchidas." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: applicationId },
      data: { status: "APPROVED", decidedAt: new Date() },
    });

    await tx.work.create({
      data: {
        applicationId: application.id,
        jobId: application.jobId,
        workerId: application.workerId,
        companyId: profile.id,
        status: "SCHEDULED",
        paymentValue: application.job.paymentValue,
        scheduledDate: application.job.date,
      },
    });

    await tx.conversation.create({
      data: {
        jobId: application.jobId,
        applicationId: application.id,
        companyId: profile.id,
        workerId: application.workerId,
      },
    });

    await notify(
      {
        userId: application.worker.userId,
        type: "APPLICATION_APPROVED",
        title: "Candidatura aprovada!",
        message: `Você foi aprovado para "${application.job.title}".`,
        link: "/trabalhador/meus-bicos?tab=aprovados",
      },
      tx,
    );
  });

  revalidatePath(`/empresa/vagas/${application.jobId}/candidaturas`);
  revalidatePath("/trabalhador/meus-bicos");
  return { success: true };
}

export async function rejectApplicationAction(
  applicationId: string,
): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: true, worker: true },
  });
  if (!application || application.job.companyId !== profile.id) {
    return { error: "Candidatura não encontrada." };
  }
  if (!canTransitionApplication(application.status, "REJECTED")) {
    return { error: "Esta candidatura já foi avaliada." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: applicationId },
      data: { status: "REJECTED", decidedAt: new Date() },
    });

    await notify(
      {
        userId: application.worker.userId,
        type: "APPLICATION_REJECTED",
        title: "Candidatura não aprovada",
        message: `Sua candidatura para "${application.job.title}" não foi aprovada desta vez.`,
        link: "/trabalhador/meus-bicos?tab=candidaturas",
      },
      tx,
    );
  });

  revalidatePath(`/empresa/vagas/${application.jobId}/candidaturas`);
  revalidatePath("/trabalhador/meus-bicos");
  return { success: true };
}
