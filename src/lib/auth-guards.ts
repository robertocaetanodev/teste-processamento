import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import type { Role } from "@/generated/prisma/enums";

export class AuthorizationError extends Error {
  constructor(message = "Você não tem permissão para executar esta ação.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user) return null;
  return session.user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) redirect("/");
  return user;
}

export async function requireWorkerProfile() {
  const user = await requireRole("WORKER");
  const profile = await prisma.workerProfile.findUnique({
    where: { userId: user.id },
  });
  if (!profile) redirect("/");
  return { user, profile };
}

export async function requireCompanyProfile() {
  const user = await requireRole("COMPANY");
  const profile = await prisma.companyProfile.findUnique({
    where: { userId: user.id },
  });
  if (!profile) redirect("/");
  return { user, profile };
}

export async function assertRole(role: Role) {
  const user = await getCurrentUser();
  if (!user || user.role !== role) {
    throw new AuthorizationError();
  }
  return user;
}
