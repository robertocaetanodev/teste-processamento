"use server";

import { revalidatePath } from "next/cache";
import { requireWorkerProfile } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { workerProfileUpdateSchema } from "@/lib/validations/profile";
import type { ActionResult } from "@/lib/actions/auth-actions";

export async function updateWorkerProfileAction(
  input: unknown,
): Promise<ActionResult> {
  const { profile } = await requireWorkerProfile();

  const parsed = workerProfileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.workerProfile.update({
    where: { id: profile.id },
    data: {
      address: parsed.data.address,
      city: parsed.data.city,
      category: parsed.data.category,
      availability: parsed.data.availability,
      bio: parsed.data.bio || null,
    },
  });

  revalidatePath("/trabalhador/perfil");
  return { success: true };
}
