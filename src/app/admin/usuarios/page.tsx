import type { Metadata } from "next";
import { Users } from "lucide-react";
import { getAdminUsers } from "@/lib/queries/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { TabLink } from "@/components/tab-link";
import { BlockUserButton } from "@/components/admin/block-user-button";
import { formatDatePtBR } from "@/lib/format";
import type { Role } from "@/generated/prisma/enums";

export const metadata: Metadata = { title: "Usuários" };

const TABS = [
  { key: "ALL", label: "Todos" },
  { key: "WORKER", label: "Trabalhadores" },
  { key: "COMPANY", label: "Empresas" },
  { key: "ADMIN", label: "Administradores" },
] as const;

export default async function AdminUsersPage({
  searchParams,
}: PageProps<"/admin/usuarios">) {
  const params = await searchParams;
  const roleParam = typeof params.role === "string" ? params.role : "ALL";
  const role = TABS.some((t) => t.key === roleParam)
    ? (roleParam as (typeof TABS)[number]["key"])
    : "ALL";

  const users = await getAdminUsers(role === "ALL" ? undefined : (role as Role));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Usuários</h1>
        <p className="mt-1 text-muted-foreground">
          Gerencie todos os usuários da plataforma.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <TabLink key={t.key} href={`/admin/usuarios?role=${t.key}`} active={role === t.key}>
            {t.label}
          </TabLink>
        ))}
      </div>

      {users.length === 0 ? (
        <EmptyState icon={Users} title="Nenhum usuário encontrado." />
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id}>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-sm text-muted-foreground">{u.email}</p>
                  <p className="text-xs text-muted-foreground">
                    Cadastrado em {formatDatePtBR(u.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{u.role}</Badge>
                  <Badge variant={u.status === "ACTIVE" ? "success" : "destructive"}>
                    {u.status === "ACTIVE" ? "Ativo" : "Bloqueado"}
                  </Badge>
                  <BlockUserButton
                    userId={u.id}
                    userName={u.name}
                    isBlocked={u.status === "BLOCKED"}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
