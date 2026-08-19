import type { Metadata } from "next";
import { Flag } from "lucide-react";
import { getAdminReports } from "@/lib/queries/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { ResolveReportActions } from "@/components/admin/resolve-report-actions";
import { formatDatePtBR } from "@/lib/format";

export const metadata: Metadata = { title: "Denúncias" };

const statusLabels = {
  OPEN: "Aberta",
  REVIEWING: "Em análise",
  RESOLVED: "Resolvida",
  DISMISSED: "Arquivada",
} as const;

const statusVariant = {
  OPEN: "warning",
  REVIEWING: "outline",
  RESOLVED: "success",
  DISMISSED: "secondary",
} as const;

const targetLabels = {
  USER: "Usuário",
  JOB: "Bico",
  REVIEW: "Avaliação",
  MESSAGE: "Mensagem",
} as const;

export default async function AdminReportsPage() {
  const reports = await getAdminReports();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Denúncias</h1>
        <p className="mt-1 text-muted-foreground">
          Acompanhe e analise denúncias enviadas pelos usuários.
        </p>
      </div>

      {reports.length === 0 ? (
        <EmptyState icon={Flag} title="Nenhuma denúncia registrada." />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{targetLabels[report.targetType]}</Badge>
                    <Badge variant={statusVariant[report.status]}>
                      {statusLabels[report.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDatePtBR(report.createdAt)}
                  </p>
                </div>
                <p className="text-sm">{report.reason}</p>
                <p className="text-xs text-muted-foreground">
                  Denunciado por {report.reporter.name}
                  {report.targetUser ? ` • Alvo: ${report.targetUser.name}` : ""}
                </p>
                {report.status === "OPEN" || report.status === "REVIEWING" ? (
                  <ResolveReportActions reportId={report.id} />
                ) : report.resolutionNote ? (
                  <p className="rounded-md bg-secondary px-3 py-2 text-xs text-muted-foreground">
                    Nota: {report.resolutionNote}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
