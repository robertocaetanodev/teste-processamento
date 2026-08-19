import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  ClipboardList,
  Search,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-secondary/60 via-background to-background" />
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 py-20 text-center sm:px-6 sm:py-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground shadow-xs">
              <TrendingUp className="size-4 text-primary" />
              Trabalhos rápidos, do seu jeito
            </span>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
              Encontre seu{" "}
              <span className="text-primary">próximo bico</span>
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground text-balance">
              Trabalhos rápidos, perto de você e do seu jeito. Conectamos
              quem precisa contratar com quem quer trabalhar — de forma
              simples, rápida e confiável.
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button size="lg" asChild className="w-full sm:w-auto">
                <Link href="/vagas">
                  Encontrar um bico
                  <ArrowRight />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                <Link href="/cadastro/empresa">Publicar um bico</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid gap-10 md:grid-cols-2 md:gap-16">
            <div>
              <span className="text-sm font-semibold text-primary">
                Para quem quer trabalhar
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Comece a ganhar dinheiro hoje mesmo
              </h2>
              <ul className="mt-8 space-y-6">
                <BenefitItem
                  icon={Search}
                  title="Encontre oportunidades"
                  description="Busque bicos por localização, categoria e disponibilidade perto de você."
                />
                <BenefitItem
                  icon={ClipboardList}
                  title="Candidate-se rapidamente"
                  description="Poucos cliques para se candidatar e aguardar a aprovação do contratante."
                />
                <BenefitItem
                  icon={Briefcase}
                  title="Construa seu histórico"
                  description="Cada bico concluído entra no seu currículo dentro da plataforma."
                />
                <BenefitItem
                  icon={Star}
                  title="Receba avaliações"
                  description="Ganhe boas avaliações e aumente sua reputação a cada trabalho."
                />
              </ul>
              <Button asChild className="mt-8">
                <Link href="/cadastro/trabalhador">
                  Criar conta e começar a trabalhar
                  <ArrowRight />
                </Link>
              </Button>
            </div>

            <div>
              <span className="text-sm font-semibold text-primary">
                Para quem contrata
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Encontre a pessoa certa em minutos
              </h2>
              <ul className="mt-8 space-y-6">
                <BenefitItem
                  icon={ClipboardList}
                  title="Publique uma oportunidade"
                  description="Descreva o bico, defina valor, data e quantidade de vagas."
                />
                <BenefitItem
                  icon={Users}
                  title="Encontre candidatos"
                  description="Veja perfis, avaliações e histórico de quem se candidatou."
                />
                <BenefitItem
                  icon={UserCheck}
                  title="Escolha rapidamente"
                  description="Aprove os candidatos ideais com um clique."
                />
                <BenefitItem
                  icon={CalendarCheck}
                  title="Acompanhe o trabalho"
                  description="Veja o andamento até a conclusão e avalie o profissional."
                />
              </ul>
              <Button variant="outline" asChild className="mt-8">
                <Link href="/cadastro/empresa">
                  Publicar um bico
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="empresas" className="border-t border-border bg-secondary/30">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6">
            <StatCard value="Simples" label="Publique um bico em minutos" />
            <StatCard value="Rápido" label="Candidaturas e aprovações ágeis" />
            <StatCard value="Confiável" label="Avaliações em cada trabalho" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function BenefitItem({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <li className="flex gap-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </li>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <Card className="border-none bg-card/80 shadow-none">
      <CardContent className="text-center">
        <p className="text-2xl font-bold text-primary">{value}</p>
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
