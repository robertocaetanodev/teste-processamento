import type { Metadata } from "next";
import { JobFilters } from "@/components/jobs/job-filters";
import { JobResults } from "@/components/jobs/job-results";
import { searchJobs } from "@/lib/queries/jobs";
import { requireWorkerProfile } from "@/lib/auth-guards";
import type { WorkCategory } from "@/generated/prisma/enums";

export const metadata: Metadata = { title: "Encontrar bicos" };

export default async function WorkerSearchPage({
  searchParams,
}: PageProps<"/trabalhador/buscar">) {
  await requireWorkerProfile();
  const params = await searchParams;
  const get = (key: string) => {
    const v = params[key];
    return typeof v === "string" ? v : undefined;
  };

  const filters = {
    q: get("q"),
    city: get("city"),
    category: get("category") as WorkCategory | undefined,
    date: get("date"),
    page: get("page") ? Number(get("page")) : 1,
  };

  const result = await searchJobs(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Encontrar bicos</h1>
        <p className="mt-1 text-muted-foreground">
          Busque trabalhos rápidos perto de você.
        </p>
      </div>
      <JobFilters />
      <JobResults
        jobs={result.jobs}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
        basePath="/trabalhador/buscar"
        detailBasePath="/trabalhador/vagas"
        searchParams={{
          q: filters.q,
          city: filters.city,
          category: filters.category,
          date: filters.date,
        }}
      />
    </div>
  );
}
