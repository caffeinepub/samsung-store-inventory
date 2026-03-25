import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../hooks/useQueries";

interface LayoutProps {
  children: ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isAdmin: boolean;
}

const navItems = [
  {
    id: "dashboard" as Page,
    label: "Dashboard",
    icon: LayoutDashboard,
    adminOnly: true,
  },
  { id: "store" as Page, label: "Store", icon: Package, adminOnly: false },
  {
    id: "service-centre" as Page,
    label: "Service Centre",
    icon: Wrench,
    adminOnly: false,
  },
  {
    id: "reports" as Page,
    label: "Reports",
    icon: BarChart3,
    adminOnly: false,
  },
  {
    id: "users" as Page,
    label: "User Management",
    icon: Users,
    adminOnly: true,
  },
];

const pageTitles: Record<Page, string> = {
  dashboard: "Dashboard",
  store: "Store",
  "service-centre": "Service Centre",
  reports: "Reports",
  users: "User Management",
};

export default function Layout({
  children,
  currentPage,
  onNavigate,
  isAdmin,
}: LayoutProps) {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: profile } = useGetCallerUserProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const visibleNav = navItems.filter((item) => !item.adminOnly || isAdmin);
  const userName = profile?.name || (identity ? "User" : "Guest");
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      {mobileOpen && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: overlay backdrop
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{
          background:
            "linear-gradient(180deg, oklch(0.14 0.032 240) 0%, oklch(0.12 0.03 238) 100%)",
          borderRight: "1px solid oklch(0.22 0.04 240)",
        }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded flex items-center justify-center text-xs font-black text-white"
              style={{ background: "oklch(0.35 0.2 263)" }}
            >
              S
            </div>
            <span
              className="text-lg font-bold tracking-widest uppercase"
              style={{ color: "oklch(0.52 0.22 263)" }}
            >
              SAMSUNG
            </span>
          </div>
          <button
            type="button"
            className="lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setMobileOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                type="button"
                key={item.id}
                data-ocid={`nav.${item.id}.link`}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
                style={
                  isActive
                    ? {
                        background:
                          "linear-gradient(135deg, oklch(0.52 0.22 263), oklch(0.4 0.2 263))",
                        boxShadow: "0 2px 8px oklch(0.52 0.22 263 / 0.3)",
                      }
                    : {}
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User area */}
        <div className="px-3 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-accent/40 mb-2">
            <Avatar className="w-7 h-7">
              <AvatarFallback
                className="text-xs font-bold text-white"
                style={{ background: "oklch(0.35 0.2 263)" }}
              >
                {userInitial}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">
                {userName}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {isAdmin ? "Owner" : "Staff"}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive text-xs"
            onClick={handleLogout}
            data-ocid="nav.logout.button"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-60">
        {/* Topbar */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between px-6 py-3"
          style={{
            background: "oklch(0.13 0.03 240 / 0.95)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid oklch(0.22 0.04 240)",
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden text-muted-foreground hover:text-foreground"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-foreground">
              {pageTitles[currentPage]}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative text-muted-foreground hover:text-foreground transition-colors"
            >
              <Bell className="w-5 h-5" />
            </button>
            <Avatar className="w-8 h-8 cursor-pointer">
              <AvatarFallback
                className="text-xs font-bold text-white"
                style={{ background: "oklch(0.35 0.2 263)" }}
              >
                {userInitial}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">{children}</main>

        {/* Footer */}
        <footer className="px-6 py-3 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
              style={{ color: "oklch(0.52 0.22 263)" }}
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
