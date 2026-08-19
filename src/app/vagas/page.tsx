import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JobFilters } from "@/components/jobs/job-filters";
import { JobResults } from "@/components/jobs/job-results";
import { searchJobs } from "@/lib/queries/jobs";
import type { WorkCategory } from "@/generated/prisma/enums";

export const metadata: Metadata = { title: "Encontrar bicos" };

export default async function PublicJobsPage({
  searchParams,
}: PageProps<"/vagas">) {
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
    <>
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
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
            basePath="/vagas"
            detailBasePath="/vagas"
            searchParams={{
              q: filters.q,
              city: filters.city,
              category: filters.category,
              date: filters.date,
            }}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
