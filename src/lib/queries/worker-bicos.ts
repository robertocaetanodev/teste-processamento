import "server-only";
import { prisma } from "@/lib/db";

export async function getAvailableJobsForWorker(workerId: string) {
  return prisma.job.findMany({
    where: { status: "PUBLISHED", applications: { none: { workerId } } },
    orderBy: { createdAt: "desc" },
    take: 12,
    include: { company: { select: { companyName: true } } },
  });
}

export async function getWorkerApplications(workerId: string) {
  return prisma.application.findMany({
    where: {
      workerId,
      status: { in: ["PENDING", "REJECTED", "WITHDRAWN", "CANCELLED"] },
    },
    orderBy: { appliedAt: "desc" },
    include: {
      job: { include: { company: { select: { companyName: true } } } },
    },
  });
}

export async function getWorkerWorksByStatus(
  workerId: string,
  status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED",
) {
  return prisma.work.findMany({
    where: { workerId, status },
    orderBy: { scheduledDate: status === "COMPLETED" ? "desc" : "asc" },
    include: {
      job: true,
      company: { select: { companyName: true } },
      review: true,
    },
  });
}
