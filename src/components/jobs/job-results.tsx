import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobCard, type JobCardData } from "@/components/job-card";
import { EmptyState } from "@/components/empty-state";

export function JobResults({
  jobs,
  total,
  page,
  totalPages,
  basePath,
  detailBasePath,
  searchParams,
}: {
  jobs: JobCardData[];
  total: number;
  page: number;
  totalPages: number;
  basePath: string;
  detailBasePath: string;
  searchParams: Record<string, string | undefined>;
}) {
  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Nenhum bico encontrado"
        description="Tente ajustar os filtros de busca ou volte mais tarde para novas oportunidades."
      />
    );
  }

  function pageHref(targetPage: number) {
    const params = new URLSearchParams(
      Object.entries(searchParams).filter(([, v]) => !!v) as [string, string][],
    );
    params.set("page", String(targetPage));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        {total} {total === 1 ? "bico encontrado" : "bicos encontrados"}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} href={`${detailBasePath}/${job.id}`} />
        ))}
      </div>
      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} asChild={page > 1}>
            {page > 1 ? <Link href={pageHref(page - 1)}>Anterior</Link> : <span>Anterior</span>}
          </Button>
          <span className="text-sm text-muted-foreground">
            Página {page} de {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} asChild={page < totalPages}>
            {page < totalPages ? <Link href={pageHref(page + 1)}>Próxima</Link> : <span>Próxima</span>}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
