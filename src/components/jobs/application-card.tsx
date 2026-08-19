import Link from "next/link";
import { Briefcase, Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ApplicationActionsRow } from "@/components/jobs/application-actions-row";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatDatePtBR } from "@/lib/format";
import type { ApplicationStatus } from "@/generated/prisma/enums";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

const statusVariant = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "destructive",
  WITHDRAWN: "outline",
  CANCELLED: "outline",
} as const;

export function ApplicationCard({
  application,
  showJobTitle = false,
}: {
  application: {
    id: string;
    status: ApplicationStatus;
    appliedAt: Date;
    jobId: string;
    job?: { id: string; title: string };
    worker: {
      id: string;
      ratingAvg: number;
      ratingCount: number;
      completedJobsCount: number;
      user: { name: string };
    };
  };
  showJobTitle?: boolean;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={`/empresa/candidatos/${application.worker.id}`}
          className="flex items-center gap-3"
        >
          <Avatar>
            <AvatarFallback className="bg-primary text-primary-foreground">
              {initials(application.worker.user.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{application.worker.user.name}</p>
            {showJobTitle && application.job ? (
              <p className="text-sm text-muted-foreground">{application.job.title}</p>
            ) : null}
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
              {application.worker.ratingCount > 0 ? (
                <span className="flex items-center gap-1">
                  <Star className="size-3.5 fill-warning text-warning" />
                  {application.worker.ratingAvg.toFixed(1)}
                </span>
              ) : (
                <span>Sem avaliações</span>
              )}
              <span className="flex items-center gap-1">
                <Briefcase className="size-3.5" />
                {application.worker.completedJobsCount} bicos
              </span>
              <span>Candidatou-se em {formatDatePtBR(application.appliedAt)}</span>
            </div>
          </div>
        </Link>

        {application.status === "PENDING" ? (
          <ApplicationActionsRow
            applicationId={application.id}
            workerName={application.worker.user.name}
          />
        ) : (
          <Badge variant={statusVariant[application.status]}>
            {APPLICATION_STATUS_LABELS[application.status]}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
