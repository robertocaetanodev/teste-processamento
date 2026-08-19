import Link from "next/link";
import type { Metadata } from "next";
import { Briefcase, CalendarClock, ClipboardList, Search, Star } from "lucide-react";
import { requireWorkerProfile } from "@/lib/auth-guards";
import { getWorkerDashboardData } from "@/lib/queries/worker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JobCard } from "@/components/job-card";
import { EmptyState } from "@/components/empty-state";
import { formatDatePtBR } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

export default async function WorkerDashboardPage() {
  const { user, profile } = await requireWorkerProfile();
  const data = await getWorkerDashboardData(profile.id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Olá, {user.name?.split(" ")[0]}! 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          {data.availableJobsCount > 0
            ? `Encontramos ${data.availableJobsCount} ${data.availableJobsCount === 1 ? "bico que pode" : "bicos que podem"} interessar você.`
            : "Ainda não há novos bicos disponíveis para você. Volte em breve."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Search} label="Bicos disponíveis" value={data.availableJobsCount} href="/trabalhador/buscar" />
        <StatCard icon={ClipboardList} label="Candidaturas pendentes" value={data.pendingApplicationsCount} href="/trabalhador/meus-bicos?tab=candidaturas" />
        <StatCard icon={CalendarClock} label="Próximos bicos" value={data.upcomingWorks.length} href="/trabalhador/meus-bicos?tab=aprovados" />
        <StatCard icon={Briefcase} label="Bicos concluídos" value={data.completedWorksCount} href="/trabalhador/meus-bicos?tab=historico" />
      </div>

      {profile.ratingCount > 0 ? (
        <Card>
          <CardContent className="flex items-center gap-3">
            <Star className="size-5 fill-warning text-warning" />
            <p className="text-sm">
              Sua avaliação média é{" "}
              <span className="font-semibold">{profile.ratingAvg.toFixed(1)}</span>{" "}
              com base em {profile.ratingCount}{" "}
              {profile.ratingCount === 1 ? "avaliação" : "avaliações"}.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Bicos recomendados para você</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/trabalhador/buscar">Ver todos</Link>
          </Button>
        </div>
        {data.recommendedJobs.length === 0 ? (
          <EmptyState
            icon={Search}
            title="Nenhum bico recomendado no momento"
            description="Assim que surgirem oportunidades compatíveis com seu perfil, elas aparecerão aqui."
            action={
              <Button asChild>
                <Link href="/trabalhador/buscar">Buscar bicos</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.recommendedJobs.map((job) => (
              <JobCard key={job.id} job={job} href={`/trabalhador/vagas/${job.id}`} />
            ))}
          </div>
        )}
      </section>

      {data.upcomingWorks.length > 0 ? (
        <section>
          <h2 className="mb-4 text-lg font-semibold">Seus próximos bicos</h2>
          <div className="space-y-3">
            {data.upcomingWorks.map((work) => (
              <Card key={work.id}>
                <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{work.job.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {work.company.companyName} • {work.job.city}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={work.status === "IN_PROGRESS" ? "success" : "outline"}>
                      {work.status === "IN_PROGRESS" ? "Em andamento" : "Agendado"}
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      {formatDatePtBR(work.scheduledDate)} • {work.job.startTime}–{work.job.endTime}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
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
