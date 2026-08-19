import { requireRole } from "@/lib/auth-guards";
import { getNotificationBellData } from "@/lib/queries/notifications";
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell";

const navItems: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/usuarios", label: "Usuários", icon: "users" },
  { href: "/admin/vagas", label: "Bicos", icon: "briefcase" },
  { href: "/admin/denuncias", label: "Denúncias", icon: "flag" },
];

export default async function AdminLayout({
  children,
}: LayoutProps<"/admin">) {
  const user = await requireRole("ADMIN");
  const { notifications, unreadCount } = await getNotificationBellData(user.id);

  return (
    <DashboardShell
      navItems={navItems}
      user={{ name: user.name ?? "", email: user.email ?? "" }}
      notifications={notifications}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
