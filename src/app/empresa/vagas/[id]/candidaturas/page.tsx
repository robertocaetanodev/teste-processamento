import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { ApplicationCard } from "@/components/jobs/application-card";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Candidaturas" };

export default async function JobApplicationsPage({
  params,
}: PageProps<"/empresa/vagas/[id]/candidaturas">) {
  const { id } = await params;
  const { profile } = await requireCompanyProfile();

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || job.companyId !== profile.id) notFound();

  const applications = await prisma.application.findMany({
    where: { jobId: id },
    orderBy: { appliedAt: "desc" },
    include: { worker: { include: { user: { select: { name: true } } } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Candidaturas</h1>
        <p className="mt-1 text-muted-foreground">Para &quot;{job.title}&quot;</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Nenhuma candidatura recebida ainda"
          description="Assim que trabalhadores se candidatarem, eles aparecerão aqui."
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      )}
    </div>
  );
}
