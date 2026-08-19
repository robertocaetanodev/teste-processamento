import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { getCompanyApplications } from "@/lib/queries/company";
import { ApplicationCard } from "@/components/jobs/application-card";
import { EmptyState } from "@/components/empty-state";
import { TabLink } from "@/components/tab-link";

export const metadata: Metadata = { title: "Candidaturas" };

const TABS = [
  { key: "PENDING", label: "Pendentes" },
  { key: "APPROVED", label: "Aprovadas" },
  { key: "REJECTED", label: "Recusadas" },
] as const;

export default async function CompanyApplicationsPage({
  searchParams,
}: PageProps<"/empresa/candidaturas">) {
  const { profile } = await requireCompanyProfile();
  const params = await searchParams;
  const statusParam = typeof params.status === "string" ? params.status : "PENDING";
  const status = TABS.some((t) => t.key === statusParam)
    ? (statusParam as (typeof TABS)[number]["key"])
    : "PENDING";

  const applications = await getCompanyApplications(profile.id, status);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Candidaturas</h1>
        <p className="mt-1 text-muted-foreground">
          Todas as candidaturas recebidas nos seus bicos.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <TabLink key={t.key} href={`/empresa/candidaturas?status=${t.key}`} active={status === t.key}>
            {t.label}
          </TabLink>
        ))}
      </div>

      {applications.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Nenhuma candidatura por aqui." />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <ApplicationCard key={app.id} application={app} showJobTitle />
          ))}
        </div>
      )}
    </div>
  );
}
