import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireCompanyProfile } from "@/lib/auth-guards";
import { getWorkerProfileDetail } from "@/lib/queries/worker-profile";
import { WorkerProfileView } from "@/components/worker-profile-view";
import { ReportButton } from "@/components/report-button";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Perfil do candidato" };

export default async function CandidateProfilePage({
  params,
}: PageProps<"/empresa/candidatos/[id]">) {
  const { id } = await params;
  await requireCompanyProfile();

  const data = await getWorkerProfileDetail(id);
  if (!data) notFound();

  const worker = await prisma.workerProfile.findUnique({
    where: { id },
    select: { userId: true },
  });

  return (
    <WorkerProfileView
      data={data}
      editSlot={
        worker ? (
          <ReportButton targetType="USER" targetId={id} targetUserId={worker.userId} />
        ) : null
      }
    />
  );
}
