import "server-only";
import { prisma } from "@/lib/db";
import type { Role } from "@/generated/prisma/enums";

export async function getAdminDashboardData() {
  const [
    totalUsers,
    totalWorkers,
    totalCompanies,
    totalJobs,
    totalApplications,
    completedWorks,
    openReports,
    totalReviews,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.user.count({ where: { role: "COMPANY" } }),
    prisma.job.count(),
    prisma.application.count(),
    prisma.work.count({ where: { status: "COMPLETED" } }),
    prisma.report.count({ where: { status: { in: ["OPEN", "REVIEWING"] } } }),
    prisma.review.count(),
  ]);

  return {
    totalUsers,
    totalWorkers,
    totalCompanies,
    totalJobs,
    totalApplications,
    completedWorks,
    openReports,
    totalReviews,
  };
}

export async function getAdminUsers(role?: Role) {
  return prisma.user.findMany({
    where: role ? { role } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function getAdminJobs() {
  return prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { company: { select: { companyName: true } } },
  });
}

export async function getAdminReports() {
  return prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      reporter: { select: { name: true } },
      targetUser: { select: { name: true } },
    },
  });
}
