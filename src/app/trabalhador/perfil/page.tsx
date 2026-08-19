import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireWorkerProfile } from "@/lib/auth-guards";
import { getWorkerProfileDetail } from "@/lib/queries/worker-profile";
import { WorkerProfileView } from "@/components/worker-profile-view";
import { WorkerProfileEdit } from "@/components/worker-profile-edit";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function WorkerProfilePage() {
  const { profile } = await requireWorkerProfile();
  const data = await getWorkerProfileDetail(profile.id);
  if (!data) notFound();

  return (
    <WorkerProfileView
      data={data}
      editSlot={
        <WorkerProfileEdit
          defaultValues={{
            address: profile.address,
            city: profile.city,
            category: profile.category,
            availability: profile.availability,
            bio: profile.bio ?? "",
          }}
        />
      }
    />
  );
}
