import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">
            A plataforma brasileira para encontrar e publicar trabalhos
            rápidos, temporários e pontuais perto de você.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold">Trabalhadores</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/vagas" className="hover:text-foreground">
                  Encontrar bicos
                </Link>
              </li>
              <li>
                <Link href="/cadastro/trabalhador" className="hover:text-foreground">
                  Criar conta
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Empresas</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/cadastro/empresa" className="hover:text-foreground">
                  Publicar um bico
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground">
                  Entrar
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Privacidade</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Seus dados pessoais são protegidos conforme a LGPD.</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Bico. Todos os direitos reservados.
      </div>
    </footer>
  );
}
