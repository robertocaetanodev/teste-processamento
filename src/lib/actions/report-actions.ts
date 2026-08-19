"use server";

import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { reportSchema } from "@/lib/validations/report";
import type { ActionResult } from "@/lib/actions/auth-actions";
import type { ReportTargetType } from "@/generated/prisma/enums";

export async function createReportAction(
  targetType: ReportTargetType,
  targetId: string,
  targetUserId: string | null,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.report.create({
    data: {
      reporterId: user.id,
      targetType,
      targetId,
      targetUserId,
      reason: parsed.data.reason,
    },
  });

  return { success: true };
}
