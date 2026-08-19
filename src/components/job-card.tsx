import Link from "next/link";
import { CalendarDays, Clock, MapPin, Users2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrencyBRL, formatDatePtBR } from "@/lib/format";
import type { WorkCategory } from "@/generated/prisma/enums";

export type JobCardData = {
  id: string;
  title: string;
  category: WorkCategory;
  city: string;
  date: Date;
  startTime: string;
  endTime: string;
  paymentValue: unknown;
  positions: number;
  company: { companyName: string };
};

export function JobCard({ job, href }: { job: JobCardData; href: string }) {
  return (
    <Link href={href} className="block">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent className="flex h-full flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold leading-tight">{job.title}</p>
              <p className="text-sm text-muted-foreground">
                {job.company.companyName}
              </p>
            </div>
            <Badge variant="secondary" className="shrink-0">
              {CATEGORY_LABELS[job.category]}
            </Badge>
          </div>

          <div className="mt-auto grid grid-cols-1 gap-1.5 text-sm text-muted-foreground sm:grid-cols-2">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0" />
              {job.city}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4 shrink-0" />
              {formatDatePtBR(job.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-4 shrink-0" />
              {job.startTime} – {job.endTime}
            </span>
            <span className="flex items-center gap-1.5">
              <Users2 className="size-4 shrink-0" />
              {job.positions} {job.positions === 1 ? "vaga" : "vagas"}
            </span>
          </div>

          <p className="text-lg font-bold text-primary">
            {formatCurrencyBRL(job.paymentValue as string)}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
