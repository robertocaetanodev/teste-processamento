import { Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { UserMenu } from "@/components/dashboard/user-menu";
import { NotificationBell, type NotificationItem } from "@/components/dashboard/notification-bell";
import { SidebarNav, type NavItem } from "@/components/dashboard/sidebar-nav";

export type { NavItem };

export function DashboardShell({
  navItems,
  user,
  notifications,
  unreadCount,
  profileHref,
  children,
}: {
  navItems: NavItem[];
  user: { name: string; email: string };
  notifications: NotificationItem[];
  unreadCount: number;
  profileHref?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-secondary/20 md:flex-row">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card md:flex md:flex-col">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Logo />
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <SidebarNav navItems={navItems} />
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur supports-backdrop-filter:bg-background/70 sm:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Abrir menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="border-b border-border">
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="space-y-1 p-4">
                <SidebarNav navItems={navItems} />
              </nav>
            </SheetContent>
          </Sheet>

          <div className="flex-1" />

          <NotificationBell notifications={notifications} unreadCount={unreadCount} />
          <UserMenu name={user.name} email={user.email} profileHref={profileHref} />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
