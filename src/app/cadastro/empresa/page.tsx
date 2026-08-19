import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { CompanySignupForm } from "@/components/auth/company-signup-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = { title: "Criar conta — Empresa" };

export default function CompanySignupPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-secondary/30 px-4 py-12">
      <div className="mb-8">
        <Logo />
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-xl">Criar conta — Empresa</CardTitle>
          <CardDescription>
            Publique bicos e encontre as pessoas certas rapidamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CompanySignupForm />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Entrar
            </Link>
          </p>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Quer trabalhar em vez de contratar?{" "}
            <Link href="/cadastro/trabalhador" className="font-medium text-primary hover:underline">
              Criar conta de trabalhador
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
