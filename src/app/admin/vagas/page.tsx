import type { Metadata } from "next";
import { Briefcase } from "lucide-react";
import { getAdminJobs } from "@/lib/queries/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { ArchiveJobButton } from "@/components/admin/archive-job-button";
import { JOB_STATUS_LABELS } from "@/lib/constants";
import { formatCurrencyBRL, formatDatePtBR } from "@/lib/format";

export const metadata: Metadata = { title: "Bicos" };

const statusVariant = {
  PUBLISHED: "success",
  PAUSED: "warning",
  CLOSED: "outline",
  ARCHIVED: "secondary",
  CANCELLED: "destructive",
} as const;

export default async function AdminJobsPage() {
  const jobs = await getAdminJobs();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bicos</h1>
        <p className="mt-1 text-muted-foreground">
          Todos os bicos publicados na plataforma.
        </p>
      </div>

      {jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="Nenhum bico publicado ainda." />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {job.company.companyName} • {job.city} • {formatDatePtBR(job.date)} •{" "}
                    {formatCurrencyBRL(job.paymentValue as unknown as string)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant[job.status]}>
                    {JOB_STATUS_LABELS[job.status]}
                  </Badge>
                  {job.status !== "ARCHIVED" ? <ArchiveJobButton jobId={job.id} /> : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
