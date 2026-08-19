import type { Metadata } from "next";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { JobForm } from "@/components/jobs/job-form";

export const metadata: Metadata = { title: "Publicar bico" };

export default async function PublishJobPage() {
  await requireCompanyProfile();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Publicar bico</h1>
        <p className="mt-1 text-muted-foreground">
          Preencha as informações para publicar uma nova oportunidade.
        </p>
      </div>
      <JobForm />
    </div>
  );
}
