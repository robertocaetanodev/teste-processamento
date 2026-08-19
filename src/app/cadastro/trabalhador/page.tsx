import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { WorkerSignupForm } from "@/components/auth/worker-signup-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = { title: "Criar conta — Trabalhador" };

export default function WorkerSignupPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-secondary/30 px-4 py-12">
      <div className="mb-8">
        <Logo />
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-xl">Criar conta — Trabalhador</CardTitle>
          <CardDescription>
            Encontre bicos perto de você e comece a trabalhar hoje.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WorkerSignupForm />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Entrar
            </Link>
          </p>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Quer contratar em vez de trabalhar?{" "}
            <Link href="/cadastro/empresa" className="font-medium text-primary hover:underline">
              Criar conta de empresa
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
