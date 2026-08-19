import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JobDetailView } from "@/components/jobs/job-detail-view";
import { getJobDetail } from "@/lib/queries/jobs";
import { auth } from "@/auth";

export default async function PublicJobDetailPage({
  params,
}: PageProps<"/vagas/[id]">) {
  const { id } = await params;
  const job = await getJobDetail(id);
  if (!job) notFound();

  const session = await auth();

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <JobDetailView
            job={job}
            actionSlot={
              session?.user ? null : (
                <div className="rounded-lg border border-border bg-card p-4 text-sm">
                  <p className="mb-3 text-muted-foreground">
                    Entre ou crie uma conta gratuita para se candidatar a este
                    bico.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button asChild>
                      <Link href={`/login?callbackUrl=/vagas/${job.id}`}>
                        Entrar
                      </Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="/cadastro/trabalhador">Criar conta</Link>
                    </Button>
                  </div>
                </div>
              )
            }
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
