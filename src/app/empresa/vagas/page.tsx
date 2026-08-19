import Link from "next/link";
import type { Metadata } from "next";
import { Briefcase, PlusCircle } from "lucide-react";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { getCompanyJobs } from "@/lib/queries/company";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { JobStatusActions } from "@/components/jobs/job-status-actions";
import { JOB_STATUS_LABELS } from "@/lib/constants";
import { formatCurrencyBRL, formatDatePtBR } from "@/lib/format";

export const metadata: Metadata = { title: "Meus bicos" };

const statusVariant = {
  PUBLISHED: "success",
  PAUSED: "warning",
  CLOSED: "outline",
  ARCHIVED: "secondary",
  CANCELLED: "destructive",
} as const;

export default async function CompanyJobsPage() {
  const { profile } = await requireCompanyProfile();
  const jobs = await getCompanyJobs(profile.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meus bicos</h1>
          <p className="mt-1 text-muted-foreground">
            Gerencie todos os bicos que você publicou.
          </p>
        </div>
        <Button asChild>
          <Link href="/empresa/publicar">
            <PlusCircle />
            Publicar bico
          </Link>
        </Button>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Você ainda não publicou nenhum bico."
          action={
            <Button asChild>
              <Link href="/empresa/publicar">Publicar bico</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link href={`/empresa/vagas/${job.id}`} className="flex-1">
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {job.city} • {formatDatePtBR(job.date)} •{" "}
                    {formatCurrencyBRL(job.paymentValue as unknown as string)} •{" "}
                    {job.positions} {job.positions === 1 ? "vaga" : "vagas"}
                  </p>
                </Link>
                <div className="flex items-center gap-2">
                  {job.pendingApplicationsCount > 0 ? (
                    <Badge variant="warning">
                      {job.pendingApplicationsCount} pendente(s)
                    </Badge>
                  ) : null}
                  <Badge variant={statusVariant[job.status]}>
                    {JOB_STATUS_LABELS[job.status]}
                  </Badge>
                  <JobStatusActions
                    jobId={job.id}
                    status={job.status}
                    hasApplications={job._count.applications > 0}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
