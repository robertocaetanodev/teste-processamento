import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { JobForm } from "@/components/jobs/job-form";

export const metadata: Metadata = { title: "Editar bico" };

export default async function EditJobPage({
  params,
}: PageProps<"/empresa/vagas/[id]/editar">) {
  const { id } = await params;
  const { profile } = await requireCompanyProfile();

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || job.companyId !== profile.id) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Editar bico</h1>
        <p className="mt-1 text-muted-foreground">
          Atualize as informações de &quot;{job.title}&quot;.
        </p>
      </div>
      <JobForm
        jobId={job.id}
        defaultValues={{
          title: job.title,
          category: job.category,
          description: job.description,
          date: job.date.toISOString().slice(0, 10),
          startTime: job.startTime,
          endTime: job.endTime,
          address: job.address,
          city: job.city,
          paymentValue: job.paymentValue.toString(),
          paymentInfo: job.paymentInfo ?? "",
          positions: String(job.positions),
          dressCode: job.dressCode ?? "",
          requirements: job.requirements,
          minAge: job.minAge ? String(job.minAge) : "",
        }}
      />
    </div>
  );
}
