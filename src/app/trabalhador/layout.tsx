import { requireWorkerProfile } from "@/lib/auth-guards";
import { getNotificationBellData } from "@/lib/queries/notifications";
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell";

const navItems: NavItem[] = [
  { href: "/trabalhador/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/trabalhador/buscar", label: "Encontrar bicos", icon: "search" },
  { href: "/trabalhador/meus-bicos", label: "Meus bicos", icon: "briefcase" },
  { href: "/trabalhador/mensagens", label: "Mensagens", icon: "message" },
  { href: "/trabalhador/perfil", label: "Meu perfil", icon: "user" },
];

export default async function WorkerLayout({
  children,
}: LayoutProps<"/trabalhador">) {
  const { user } = await requireWorkerProfile();
  const { notifications, unreadCount } = await getNotificationBellData(user.id);

  return (
    <DashboardShell
      navItems={navItems}
      user={{ name: user.name ?? "", email: user.email ?? "" }}
      notifications={notifications}
      unreadCount={unreadCount}
      profileHref="/trabalhador/perfil"
    >
      {children}
    </DashboardShell>
  );
}
