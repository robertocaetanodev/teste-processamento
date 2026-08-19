import "server-only";
import { prisma } from "@/lib/db";

export async function getWorkerDashboardData(workerId: string) {
  const profile = await prisma.workerProfile.findUniqueOrThrow({
    where: { id: workerId },
  });

  const [
    availableJobsCount,
    recommendedJobs,
    pendingApplicationsCount,
    approvedApplicationsCount,
    upcomingWorks,
    completedWorksCount,
  ] = await Promise.all([
    prisma.job.count({
      where: {
        status: "PUBLISHED",
        applications: { none: { workerId } },
      },
    }),
    prisma.job.findMany({
      where: {
        status: "PUBLISHED",
        applications: { none: { workerId } },
        OR: [{ category: profile.category }, { city: profile.city }],
      },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { company: { select: { companyName: true } } },
    }),
    prisma.application.count({
      where: { workerId, status: "PENDING" },
    }),
    prisma.application.count({
      where: { workerId, status: "APPROVED" },
    }),
    prisma.work.findMany({
      where: { workerId, status: { in: ["SCHEDULED", "IN_PROGRESS"] } },
      orderBy: { scheduledDate: "asc" },
      take: 5,
      include: {
        job: { select: { title: true, city: true, startTime: true, endTime: true } },
        company: { select: { companyName: true } },
      },
    }),
    prisma.work.count({ where: { workerId, status: "COMPLETED" } }),
  ]);

  return {
    profile,
    availableJobsCount,
    recommendedJobs,
    pendingApplicationsCount,
    approvedApplicationsCount,
    upcomingWorks,
    completedWorksCount,
  };
}
