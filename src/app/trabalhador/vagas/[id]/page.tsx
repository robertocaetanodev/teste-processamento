import { notFound } from "next/navigation";
import { JobDetailView } from "@/components/jobs/job-detail-view";
import { ApplyButton } from "@/components/jobs/apply-button";
import { ReportButton } from "@/components/report-button";
import { getJobDetail, getWorkerApplicationForJob } from "@/lib/queries/jobs";
import { requireWorkerProfile } from "@/lib/auth-guards";

export default async function WorkerJobDetailPage({
  params,
}: PageProps<"/trabalhador/vagas/[id]">) {
  const { id } = await params;
  const { profile } = await requireWorkerProfile();

  const [job, application] = await Promise.all([
    getJobDetail(id),
    getWorkerApplicationForJob(id, profile.id),
  ]);
  if (!job) notFound();

  return (
    <JobDetailView
      job={job}
      actionSlot={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ApplyButton
            jobId={job.id}
            jobTitle={job.title}
            existingStatus={application?.status}
            existingApplicationId={application?.id}
          />
          <ReportButton targetType="JOB" targetId={job.id} />
        </div>
      }
    />
  );
}
