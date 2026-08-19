import { requireCompanyProfile } from "@/lib/auth-guards";
import { getNotificationBellData } from "@/lib/queries/notifications";
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell";

const navItems: NavItem[] = [
  { href: "/empresa/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/empresa/publicar", label: "Publicar bico", icon: "plus" },
  { href: "/empresa/vagas", label: "Meus bicos", icon: "briefcase" },
  { href: "/empresa/candidaturas", label: "Candidaturas", icon: "clipboard" },
  { href: "/empresa/mensagens", label: "Mensagens", icon: "message" },
];

export default async function CompanyLayout({
  children,
}: LayoutProps<"/empresa">) {
  const { user } = await requireCompanyProfile();
  const { notifications, unreadCount } = await getNotificationBellData(user.id);

  return (
    <DashboardShell
      navItems={navItems}
      user={{ name: user.name ?? "", email: user.email ?? "" }}
      notifications={notifications}
      unreadCount={unreadCount}
      profileHref="/empresa/perfil"
    >
      {children}
    </DashboardShell>
  );
}
