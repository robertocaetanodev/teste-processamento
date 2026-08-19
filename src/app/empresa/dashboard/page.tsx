import Link from "next/link";
import type { Metadata } from "next";
import { Briefcase, CalendarClock, ClipboardList, PlusCircle } from "lucide-react";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { getCompanyDashboardData } from "@/lib/queries/company";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { JOB_STATUS_LABELS } from "@/lib/constants";
import { formatCurrencyBRL, formatDatePtBR } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

const statusVariant = {
  PUBLISHED: "success",
  PAUSED: "warning",
  CLOSED: "outline",
  ARCHIVED: "secondary",
  CANCELLED: "destructive",
} as const;

export default async function CompanyDashboardPage() {
  const { user, profile } = await requireCompanyProfile();
  const data = await getCompanyDashboardData(profile.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Olá, {user.name?.split(" ")[0]}! 👋
          </h1>
          <p className="mt-1 text-muted-foreground">
            Gerencie seus bicos e candidatos em um só lugar.
          </p>
        </div>
        <Button asChild>
          <Link href="/empresa/publicar">
            <PlusCircle />
            Publicar bico
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Briefcase} label="Bicos publicados" value={data.publishedJobsCount} href="/empresa/vagas" />
        <StatCard icon={ClipboardList} label="Candidaturas pendentes" value={data.pendingApplicationsCount} href="/empresa/candidaturas" />
        <StatCard icon={CalendarClock} label="Bicos ativos" value={data.activeWorksCount} href="/empresa/vagas" />
        <StatCard icon={Briefcase} label="Bicos concluídos" value={data.completedWorksCount} href="/empresa/vagas" />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Bicos recentes</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/empresa/vagas">Ver todos</Link>
          </Button>
        </div>
        {data.recentJobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="Você ainda não publicou nenhum bico."
            description="Publique sua primeira oportunidade e comece a receber candidaturas."
            action={
              <Button asChild>
                <Link href="/empresa/publicar">Publicar bico</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {data.recentJobs.map((job) => (
              <Link key={job.id} href={`/empresa/vagas/${job.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{job.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {job.city} • {formatDatePtBR(job.date)} •{" "}
                        {formatCurrencyBRL(job.paymentValue as unknown as string)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {job._count.applications > 0 ? (
                        <Badge variant="warning">
                          {job._count.applications} nova(s) candidatura(s)
                        </Badge>
                      ) : null}
                      <Badge variant={statusVariant[job.status]}>
                        {JOB_STATUS_LABELS[job.status]}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {label}
          </CardTitle>
          <Icon className="size-4 text-primary" />
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{value}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
