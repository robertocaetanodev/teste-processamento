"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { reviewSchema } from "@/lib/validations/review";
import type { ActionResult } from "@/lib/actions/auth-actions";

export async function createReviewAction(
  workId: string,
  input: unknown,
): Promise<ActionResult> {
  const { user, profile } = await requireCompanyProfile();

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const work = await prisma.work.findUnique({
    where: { id: workId },
    include: { job: true, worker: true, review: true },
  });
  if (!work || work.companyId !== profile.id) {
    return { error: "Bico não encontrado." };
  }
  if (work.status !== "COMPLETED") {
    return { error: "Só é possível avaliar bicos concluídos." };
  }
  if (work.review) {
    return { error: "Este bico já foi avaliado." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        workId,
        authorId: user.id,
        companyId: profile.id,
        workerId: work.workerId,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      },
    });

    const stats = await tx.review.aggregate({
      where: { workerId: work.workerId },
      _avg: { rating: true },
      _count: true,
    });

    await tx.workerProfile.update({
      where: { id: work.workerId },
      data: {
        ratingAvg: stats._avg.rating ?? 0,
        ratingCount: stats._count,
      },
    });

    await notify(
      {
        userId: work.worker.userId,
        type: "REVIEW_RECEIVED",
        title: "Você recebeu uma avaliação",
        message: `Você foi avaliado com ${parsed.data.rating} estrela(s) pelo bico "${work.job.title}".`,
        link: "/trabalhador/perfil",
      },
      tx,
    );
  });

  revalidatePath("/empresa/vagas");
  revalidatePath("/trabalhador/meus-bicos");
  revalidatePath("/trabalhador/perfil");
  return { success: true };
}
