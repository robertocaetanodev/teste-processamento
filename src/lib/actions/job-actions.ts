"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { jobSchema } from "@/lib/validations/job";
import { canTransitionJob } from "@/lib/domain/transitions";
import type { ActionResult } from "@/lib/actions/auth-actions";

export async function createJobAction(input: unknown): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const data = parsed.data;

  const job = await prisma.job.create({
    data: {
      companyId: profile.id,
      title: data.title,
      category: data.category,
      description: data.description,
      date: new Date(data.date),
      startTime: data.startTime,
      endTime: data.endTime,
      address: data.address,
      city: data.city,
      paymentValue: data.paymentValue,
      paymentInfo: data.paymentInfo || null,
      positions: data.positions,
      dressCode: data.dressCode || null,
      requirements: data.requirements,
      minAge: data.minAge ?? null,
      status: "PUBLISHED",
    },
  });

  revalidatePath("/empresa/dashboard");
  revalidatePath("/empresa/vagas");
  redirect(`/empresa/vagas/${job.id}`);
}

export async function updateJobAction(
  jobId: string,
  input: unknown,
): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.companyId !== profile.id) {
    return { error: "Bico não encontrado." };
  }
  if (job.status === "CLOSED" || job.status === "ARCHIVED") {
    return { error: "Não é possível editar um bico encerrado ou arquivado." };
  }

  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const data = parsed.data;

  await prisma.job.update({
    where: { id: jobId },
    data: {
      title: data.title,
      category: data.category,
      description: data.description,
      date: new Date(data.date),
      startTime: data.startTime,
      endTime: data.endTime,
      address: data.address,
      city: data.city,
      paymentValue: data.paymentValue,
      paymentInfo: data.paymentInfo || null,
      positions: data.positions,
      dressCode: data.dressCode || null,
      requirements: data.requirements,
      minAge: data.minAge ?? null,
    },
  });

  revalidatePath(`/empresa/vagas/${jobId}`);
  return { success: true };
}

async function transitionJobStatus(
  jobId: string,
  to: "PAUSED" | "PUBLISHED" | "CLOSED" | "ARCHIVED" | "CANCELLED",
): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.companyId !== profile.id) {
    return { error: "Bico não encontrado." };
  }
  if (!canTransitionJob(job.status, to)) {
    return {
      error: "Esta ação não é permitida para o status atual do bico.",
    };
  }

  await prisma.job.update({ where: { id: jobId }, data: { status: to } });
  revalidatePath("/empresa/vagas");
  revalidatePath(`/empresa/vagas/${jobId}`);
  return { success: true };
}

export async function pauseJobAction(jobId: string) {
  return transitionJobStatus(jobId, "PAUSED");
}

export async function reactivateJobAction(jobId: string) {
  return transitionJobStatus(jobId, "PUBLISHED");
}

export async function closeJobAction(jobId: string) {
  return transitionJobStatus(jobId, "CLOSED");
}

export async function archiveJobAction(jobId: string) {
  return transitionJobStatus(jobId, "ARCHIVED");
}

export async function deleteJobAction(jobId: string): Promise<ActionResult> {
  const { profile } = await requireCompanyProfile();

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { _count: { select: { applications: true } } },
  });
  if (!job || job.companyId !== profile.id) {
    return { error: "Bico não encontrado." };
  }
  if (job._count.applications > 0) {
    return {
      error:
        "Não é possível excluir um bico que já possui candidaturas. Arquive-o em vez disso.",
    };
  }

  await prisma.job.delete({ where: { id: jobId } });
  revalidatePath("/empresa/vagas");
  return { success: true };
}
