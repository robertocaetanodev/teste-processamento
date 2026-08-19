import "server-only";
import { prisma } from "@/lib/db";

export async function getCompanyDashboardData(companyId: string) {
  const [
    publishedJobsCount,
    pendingApplicationsCount,
    activeWorksCount,
    completedWorksCount,
    recentJobs,
  ] = await Promise.all([
    prisma.job.count({ where: { companyId, status: "PUBLISHED" } }),
    prisma.application.count({
      where: { job: { companyId }, status: "PENDING" },
    }),
    prisma.work.count({
      where: { companyId, status: { in: ["SCHEDULED", "IN_PROGRESS"] } },
    }),
    prisma.work.count({ where: { companyId, status: "COMPLETED" } }),
    prisma.job.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        _count: {
          select: { applications: { where: { status: "PENDING" } } },
        },
      },
    }),
  ]);

  return {
    publishedJobsCount,
    pendingApplicationsCount,
    activeWorksCount,
    completedWorksCount,
    recentJobs,
  };
}

export async function getCompanyJobs(companyId: string) {
  const jobs = await prisma.job.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          applications: true,
        },
      },
    },
  });

  if (jobs.length === 0) return [];

  const pendingCounts = await prisma.application.groupBy({
    by: ["jobId"],
    where: { jobId: { in: jobs.map((j) => j.id) }, status: "PENDING" },
    _count: true,
  });
  const pendingByJob = new Map(pendingCounts.map((p) => [p.jobId, p._count]));

  return jobs.map((job) => ({
    ...job,
    pendingApplicationsCount: pendingByJob.get(job.id) ?? 0,
  }));
}

export async function getCompanyJobDetail(jobId: string, companyId: string) {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.companyId !== companyId) return null;

  const works = await prisma.work.findMany({
    where: { jobId },
    include: {
      worker: { include: { user: { select: { name: true } } } },
      review: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const applicationCounts = await prisma.application.groupBy({
    by: ["status"],
    where: { jobId },
    _count: true,
  });

  return { job, works, applicationCounts };
}

export async function getCompanyApplications(
  companyId: string,
  status?: "PENDING" | "APPROVED" | "REJECTED",
) {
  return prisma.application.findMany({
    where: {
      job: { companyId },
      ...(status ? { status } : {}),
    },
    orderBy: { appliedAt: "desc" },
    include: {
      job: { select: { id: true, title: true } },
      worker: { include: { user: { select: { name: true } } } },
    },
  });
}
