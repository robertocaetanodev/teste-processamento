import { Briefcase, CalendarDays, MapPin, Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/empty-state";
import { CATEGORY_LABELS, AVAILABILITY_LABELS } from "@/lib/constants";
import { formatCurrencyBRL, formatDatePtBR } from "@/lib/format";
import type { getWorkerProfileDetail } from "@/lib/queries/worker-profile";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

type Data = NonNullable<Awaited<ReturnType<typeof getWorkerProfileDetail>>>;

export function WorkerProfileView({
  data,
  editSlot,
}: {
  data: Data;
  editSlot?: React.ReactNode;
}) {
  const { profile, history, reviews } = data;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-primary text-lg text-primary-foreground">
                {initials(profile.user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold">{profile.user.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                {profile.ratingCount > 0 ? (
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <Star className="size-4 fill-warning text-warning" />
                    {profile.ratingAvg.toFixed(1)}
                    <span className="text-muted-foreground">
                      ({profile.ratingCount})
                    </span>
                  </span>
                ) : (
                  <span>Sem avaliações ainda</span>
                )}
                <span className="flex items-center gap-1">
                  <Briefcase className="size-3.5" />
                  {profile.completedJobsCount} bicos realizados
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {profile.city}
                  {profile.state ? `/${profile.state}` : ""}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant="secondary">{CATEGORY_LABELS[profile.category]}</Badge>
                <Badge variant="outline">{AVAILABILITY_LABELS[profile.availability]}</Badge>
              </div>
            </div>
          </div>
          {editSlot}
        </CardContent>
      </Card>

      {profile.bio ? (
        <Card>
          <CardContent>
            <h2 className="mb-2 font-semibold">Sobre</h2>
            <p className="text-sm text-muted-foreground">{profile.bio}</p>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent>
          <h2 className="mb-4 font-semibold">Histórico de bicos</h2>
          {history.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Nenhum bico concluído ainda"
              description="O histórico de trabalhos aparecerá aqui conforme os bicos forem concluídos."
            />
          ) : (
            <ul className="space-y-4">
              {history.map((work, i) => (
                <li key={work.id}>
                  {i > 0 ? <Separator className="mb-4" /> : null}
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{work.job.title}</p>
                      <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="size-3.5" />
                          {work.completedAt ? formatDatePtBR(work.completedAt) : "—"}
                        </span>
                        <span>{formatCurrencyBRL(work.paymentValue as unknown as string)}</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {work.job.city}
                        </span>
                      </p>
                    </div>
                    {work.review ? (
                      <span className="flex items-center gap-1 font-medium">
                        <Star className="size-4 fill-warning text-warning" />
                        {work.review.rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="mb-4 font-semibold">Avaliações</h2>
          {reviews.length === 0 ? (
            <EmptyState icon={Star} title="Nenhuma avaliação recebida ainda" />
          ) : (
            <ul className="space-y-4">
              {reviews.map((review, i) => (
                <li key={review.id}>
                  {i > 0 ? <Separator className="mb-4" /> : null}
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1 font-medium">
                      <Star className="size-4 fill-warning text-warning" />
                      {review.rating.toFixed(1)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDatePtBR(review.createdAt)}
                    </p>
                  </div>
                  {review.comment ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {review.company.companyName}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
