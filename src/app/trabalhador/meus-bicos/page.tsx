import type { Metadata } from "next";
import { Briefcase, CalendarDays, MapPin, Search, Star } from "lucide-react";
import { requireWorkerProfile } from "@/lib/auth-guards";
import {
  getAvailableJobsForWorker,
  getWorkerApplications,
  getWorkerWorksByStatus,
} from "@/lib/queries/worker-bicos";
import { TabLink } from "@/components/tab-link";
import { JobCard } from "@/components/job-card";
import { EmptyState } from "@/components/empty-state";
import { ApplyButton } from "@/components/jobs/apply-button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrencyBRL, formatDatePtBR } from "@/lib/format";

export const metadata: Metadata = { title: "Meus bicos" };

const TABS = [
  { key: "disponiveis", label: "Disponíveis" },
  { key: "candidaturas", label: "Candidaturas" },
  { key: "aprovados", label: "Aprovados" },
  { key: "andamento", label: "Em andamento" },
  { key: "concluidos", label: "Concluídos" },
  { key: "historico", label: "Histórico" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default async function MeusBicosPage({
  searchParams,
}: PageProps<"/trabalhador/meus-bicos">) {
  const { profile } = await requireWorkerProfile();
  const params = await searchParams;
  const tabParam = typeof params.tab === "string" ? params.tab : "disponiveis";
  const tab: TabKey = TABS.some((t) => t.key === tabParam)
    ? (tabParam as TabKey)
    : "disponiveis";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Meus bicos</h1>
        <p className="mt-1 text-muted-foreground">
          Acompanhe suas candidaturas e trabalhos do início ao fim.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <TabLink
            key={t.key}
            href={`/trabalhador/meus-bicos?tab=${t.key}`}
            active={tab === t.key}
          >
            {t.label}
          </TabLink>
        ))}
      </div>

      {tab === "disponiveis" ? <DisponiveisTab workerId={profile.id} /> : null}
      {tab === "candidaturas" ? <CandidaturasTab workerId={profile.id} /> : null}
      {tab === "aprovados" ? <WorksTab workerId={profile.id} status="SCHEDULED" /> : null}
      {tab === "andamento" ? <WorksTab workerId={profile.id} status="IN_PROGRESS" /> : null}
      {tab === "concluidos" ? <HistoricoTab workerId={profile.id} /> : null}
      {tab === "historico" ? <HistoricoTab workerId={profile.id} /> : null}
    </div>
  );
}

async function DisponiveisTab({ workerId }: { workerId: string }) {
  const jobs = await getAvailableJobsForWorker(workerId);
  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Nenhum bico disponível no momento"
        description="Novas oportunidades aparecerão aqui assim que forem publicadas."
      />
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} href={`/trabalhador/vagas/${job.id}`} />
      ))}
    </div>
  );
}

async function CandidaturasTab({ workerId }: { workerId: string }) {
  const applications = await getWorkerApplications(workerId);
  if (applications.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="Você ainda não se candidatou a nenhum bico."
        description="Explore os bicos disponíveis e candidate-se em poucos cliques."
      />
    );
  }
  return (
    <div className="space-y-3">
      {applications.map((app) => (
        <Card key={app.id}>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{app.job.title}</p>
              <p className="text-sm text-muted-foreground">
                {app.job.company.companyName} • {app.job.city} •{" "}
                {formatDatePtBR(app.appliedAt)}
              </p>
            </div>
            <ApplyButton
              jobId={app.jobId}
              jobTitle={app.job.title}
              existingStatus={app.status}
              existingApplicationId={app.id}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function WorksTab({
  workerId,
  status,
}: {
  workerId: string;
  status: "SCHEDULED" | "IN_PROGRESS";
}) {
  const works = await getWorkerWorksByStatus(workerId, status);
  if (works.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title={
          status === "SCHEDULED"
            ? "Nenhum bico aprovado no momento"
            : "Nenhum bico em andamento"
        }
      />
    );
  }
  return (
    <div className="space-y-3">
      {works.map((work) => (
        <Card key={work.id}>
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{work.job.title}</p>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-3.5" />
                {work.company.companyName} • {work.job.city}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={status === "IN_PROGRESS" ? "success" : "outline"}>
                {status === "IN_PROGRESS" ? "Em andamento" : "Agendado"}
              </Badge>
              <p className="text-sm text-muted-foreground">
                {formatDatePtBR(work.scheduledDate)}
              </p>
              <p className="font-semibold text-primary">
                {formatCurrencyBRL(work.paymentValue as unknown as string)}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function HistoricoTab({ workerId }: { workerId: string }) {
  const works = await getWorkerWorksByStatus(workerId, "COMPLETED");
  if (works.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="Você ainda não concluiu nenhum bico."
        description="Seu histórico de trabalhos concluídos aparecerá aqui."
      />
    );
  }
  return (
    <div className="space-y-3">
      {works.map((work) => (
        <Card key={work.id}>
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{work.job.title}</p>
              <p className="text-sm text-muted-foreground">
                {work.company.companyName}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CalendarDays className="size-3.5" />
                  {formatDatePtBR(work.scheduledDate)}
                </span>
                <span>{formatCurrencyBRL(work.paymentValue as unknown as string)}</span>
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {work.job.city}
                </span>
              </p>
            </div>
            {work.review ? (
              <span className="flex items-center gap-1 font-medium">
                <Star className="size-4 fill-warning text-warning" />
                {work.review.rating.toFixed(1)}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">
                Aguardando avaliação
              </span>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
