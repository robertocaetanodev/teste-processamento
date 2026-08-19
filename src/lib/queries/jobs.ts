import "server-only";
import { prisma } from "@/lib/db";
import type { WorkCategory } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

export type JobSearchFilters = {
  city?: string;
  category?: WorkCategory;
  minValue?: number;
  maxValue?: number;
  date?: string;
  q?: string;
  page?: number;
};

const PAGE_SIZE = 9;

export async function searchJobs(filters: JobSearchFilters) {
  const page = filters.page && filters.page > 0 ? filters.page : 1;

  const where: Prisma.JobWhereInput = {
    status: "PUBLISHED",
    ...(filters.city
      ? { city: { contains: filters.city, mode: "insensitive" } }
      : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.date ? { date: new Date(filters.date) } : {}),
    ...(filters.q
      ? { title: { contains: filters.q, mode: "insensitive" } }
      : {}),
    ...(filters.minValue || filters.maxValue
      ? {
          paymentValue: {
            ...(filters.minValue ? { gte: filters.minValue } : {}),
            ...(filters.maxValue ? { lte: filters.maxValue } : {}),
          },
        }
      : {}),
  };

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { company: { select: { companyName: true } } },
    }),
    prisma.job.count({ where }),
  ]);

  return {
    jobs,
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getJobDetail(jobId: string) {
  return prisma.job.findUnique({
    where: { id: jobId },
    include: {
      company: {
        select: {
          id: true,
          companyName: true,
          city: true,
          description: true,
        },
      },
      _count: { select: { applications: { where: { status: "APPROVED" } } } },
    },
  });
}

export async function getWorkerApplicationForJob(jobId: string, workerId: string) {
  return prisma.application.findUnique({
    where: { jobId_workerId: { jobId, workerId } },
  });
}
