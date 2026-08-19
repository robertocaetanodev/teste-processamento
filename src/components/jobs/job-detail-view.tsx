import {
  Banknote,
  Building2,
  CalendarDays,
  Clock,
  MapPin,
  Shirt,
  Users2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrencyBRL, formatDateLongPtBR } from "@/lib/format";
import type { WorkCategory } from "@/generated/prisma/enums";

export type JobDetailData = {
  id: string;
  title: string;
  category: WorkCategory;
  description: string;
  date: Date;
  startTime: string;
  endTime: string;
  address: string;
  city: string;
  paymentValue: unknown;
  paymentInfo: string | null;
  positions: number;
  dressCode: string | null;
  requirements: string[];
  minAge: number | null;
  company: {
    companyName: string;
    city: string;
    description: string | null;
  };
  _count: { applications: number };
};

export function JobDetailView({
  job,
  actionSlot,
}: {
  job: JobDetailData;
  actionSlot?: React.ReactNode;
}) {
  const spotsLeft = Math.max(0, job.positions - job._count.applications);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-2">
            {CATEGORY_LABELS[job.category]}
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {job.title}
          </h1>
          <p className="mt-1 text-muted-foreground">{job.company.companyName}</p>
        </div>
        <p className="text-3xl font-bold text-primary">
          {formatCurrencyBRL(job.paymentValue as string)}
        </p>
      </div>

      {actionSlot}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoItem icon={CalendarDays} label="Data" value={formatDateLongPtBR(job.date)} />
        <InfoItem icon={Clock} label="Horário" value={`${job.startTime} — ${job.endTime}`} />
        <InfoItem icon={MapPin} label="Local" value={`${job.address}, ${job.city}`} />
        <InfoItem
          icon={Users2}
          label="Quantidade"
          value={`${spotsLeft} de ${job.positions} ${job.positions === 1 ? "vaga" : "vagas"} disponíveis`}
        />
        {job.paymentInfo ? (
          <InfoItem icon={Banknote} label="Pagamento" value={job.paymentInfo} />
        ) : null}
        {job.minAge ? (
          <InfoItem icon={Users2} label="Idade mínima" value={`${job.minAge} anos`} />
        ) : null}
      </div>

      <Card>
        <CardContent className="space-y-2">
          <h2 className="font-semibold">Descrição</h2>
          <p className="whitespace-pre-line text-sm text-muted-foreground">
            {job.description}
          </p>
        </CardContent>
      </Card>

      {job.dressCode ? (
        <Card>
          <CardContent className="space-y-2">
            <h2 className="flex items-center gap-2 font-semibold">
              <Shirt className="size-4" />
              Vestimenta
            </h2>
            <p className="text-sm text-muted-foreground">{job.dressCode}</p>
          </CardContent>
        </Card>
      ) : null}

      {job.requirements.length > 0 ? (
        <Card>
          <CardContent className="space-y-2">
            <h2 className="font-semibold">Requisitos</h2>
            <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
              {job.requirements.map((req, i) => (
                <li key={i}>{req}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="space-y-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <Building2 className="size-4" />
            Contratante
          </h2>
          <p className="text-sm font-medium">{job.company.companyName}</p>
          <p className="text-sm text-muted-foreground">{job.company.city}</p>
          {job.company.description ? (
            <p className="text-sm text-muted-foreground">
              {job.company.description}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </span>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-sm font-medium">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
