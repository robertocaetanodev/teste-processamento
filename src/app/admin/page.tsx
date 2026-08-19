import type { Metadata } from "next";
import { Briefcase, ClipboardList, Flag, Star, Users } from "lucide-react";
import { getAdminDashboardData } from "@/lib/queries/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Painel administrativo</h1>
        <p className="mt-1 text-muted-foreground">
          Visão geral da plataforma Bico.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Users} label="Usuários" value={data.totalUsers} />
        <StatCard icon={Users} label="Trabalhadores" value={data.totalWorkers} />
        <StatCard icon={Users} label="Empresas" value={data.totalCompanies} />
        <StatCard icon={Briefcase} label="Bicos publicados" value={data.totalJobs} />
        <StatCard icon={ClipboardList} label="Candidaturas" value={data.totalApplications} />
        <StatCard icon={Briefcase} label="Bicos concluídos" value={data.completedWorks} />
        <StatCard icon={Star} label="Avaliações" value={data.totalReviews} />
        <StatCard icon={Flag} label="Denúncias abertas" value={data.openReports} />
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <Card>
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
  );
}
