import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PageSkeleton } from "@/components/page-skeleton";

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <PageSkeleton />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
