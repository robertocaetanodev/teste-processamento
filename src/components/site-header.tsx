import Link from "next/link";
import { Menu } from "lucide-react";
import { auth } from "@/auth";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const roleHome: Record<string, string> = {
  WORKER: "/trabalhador/dashboard",
  COMPANY: "/empresa/dashboard",
  ADMIN: "/admin",
};

export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;
  const homeHref = user ? (roleHome[user.role] ?? "/") : null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          <Link href="/vagas" className="transition-colors hover:text-foreground">
            Encontrar bicos
          </Link>
          <Link href="/#empresas" className="transition-colors hover:text-foreground">
            Para empresas
          </Link>
          <Link href="/#como-funciona" className="transition-colors hover:text-foreground">
            Como funciona
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Button asChild>
              <Link href={homeHref!}>Ir para o painel</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Entrar</Link>
              </Button>
              <Button asChild>
                <Link href="/cadastro/trabalhador">Criar conta</Link>
              </Button>
            </>
          )}
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden" aria-label="Abrir menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle>
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              <Link
                href="/vagas"
                className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-accent"
              >
                Encontrar bicos
              </Link>
              <Link
                href="/#empresas"
                className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-accent"
              >
                Para empresas
              </Link>
              <Link
                href="/#como-funciona"
                className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-accent"
              >
                Como funciona
              </Link>
              <div className="my-2 border-t border-border" />
              {user ? (
                <Button asChild>
                  <Link href={homeHref!}>Ir para o painel</Link>
                </Button>
              ) : (
                <div className="flex flex-col gap-2 pt-1">
                  <Button variant="outline" asChild>
                    <Link href="/login">Entrar</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/cadastro/trabalhador">Criar conta</Link>
                  </Button>
                </div>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
