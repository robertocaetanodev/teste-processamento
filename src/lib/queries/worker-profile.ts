import "server-only";
import { prisma } from "@/lib/db";

export async function getWorkerProfileDetail(workerId: string) {
  const profile = await prisma.workerProfile.findUnique({
    where: { id: workerId },
    select: {
      id: true,
      city: true,
      state: true,
      category: true,
      availability: true,
      bio: true,
      ratingAvg: true,
      ratingCount: true,
      completedJobsCount: true,
      createdAt: true,
      user: { select: { name: true, avatarUrl: true } },
    },
  });
  if (!profile) return null;

  const [history, reviews] = await Promise.all([
    prisma.work.findMany({
      where: { workerId, status: "COMPLETED" },
      orderBy: { completedAt: "desc" },
      take: 10,
      include: {
        job: { select: { title: true, city: true } },
        review: { select: { rating: true } },
      },
    }),
    prisma.review.findMany({
      where: { workerId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { company: { select: { companyName: true } } },
    }),
  ]);

  return { profile, history, reviews };
}
