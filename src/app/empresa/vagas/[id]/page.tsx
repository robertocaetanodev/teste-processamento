import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ClipboardList, Users2 } from "lucide-react";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { getCompanyJobDetail } from "@/lib/queries/company";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { JobStatusActions } from "@/components/jobs/job-status-actions";
import { WorkActionsRow } from "@/components/jobs/work-actions-row";
import { JOB_STATUS_LABELS, WORK_STATUS_LABELS } from "@/lib/constants";
import { formatCurrencyBRL, formatDateLongPtBR, formatDatePtBR } from "@/lib/format";

export const metadata: Metadata = { title: "Detalhes do bico" };

const jobStatusVariant = {
  PUBLISHED: "success",
  PAUSED: "warning",
  CLOSED: "outline",
  ARCHIVED: "secondary",
  CANCELLED: "destructive",
} as const;

const workStatusVariant = {
  SCHEDULED: "outline",
  IN_PROGRESS: "success",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
} as const;

export default async function CompanyJobDetailPage({
  params,
}: PageProps<"/empresa/vagas/[id]">) {
  const { id } = await params;
  const { profile } = await requireCompanyProfile();
  const detail = await getCompanyJobDetail(id, profile.id);
  if (!detail) notFound();

  const { job, works, applicationCounts } = detail;
  const pendingCount =
    applicationCounts.find((c) => c.status === "PENDING")?._count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant={jobStatusVariant[job.status]} className="mb-2">
            {JOB_STATUS_LABELS[job.status]}
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight">{job.title}</h1>
          <p className="mt-1 text-muted-foreground">
            {job.city} • {formatDateLongPtBR(job.date)} • {job.startTime}–{job.endTime}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/empresa/vagas/${job.id}/candidaturas`}>
              <ClipboardList />
              Candidaturas
              {pendingCount > 0 ? (
                <Badge variant="warning" className="ml-1">
                  {pendingCount}
                </Badge>
              ) : null}
            </Link>
          </Button>
          <JobStatusActions
            jobId={job.id}
            status={job.status}
            hasApplications={applicationCounts.length > 0}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">Valor</p>
            <p className="text-lg font-bold text-primary">
              {formatCurrencyBRL(job.paymentValue as unknown as string)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">Vagas</p>
            <p className="text-lg font-bold">{job.positions}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">Candidaturas pendentes</p>
            <p className="text-lg font-bold">{pendingCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-2">
          <h2 className="font-semibold">Descrição</h2>
          <p className="whitespace-pre-line text-sm text-muted-foreground">
            {job.description}
          </p>
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Trabalhadores aprovados</h2>
        {works.length === 0 ? (
          <EmptyState
            icon={Users2}
            title="Nenhum trabalhador aprovado ainda"
            description="Aprove candidaturas para acompanhar o andamento do trabalho aqui."
          />
        ) : (
          <div className="space-y-3">
            {works.map((work) => (
              <Card key={work.id}>
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{work.worker.user.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Agendado para {formatDatePtBR(work.scheduledDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant={workStatusVariant[work.status]}>
                      {WORK_STATUS_LABELS[work.status]}
                    </Badge>
                    <WorkActionsRow
                      workId={work.id}
                      status={work.status}
                      hasReview={!!work.review}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
