"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, UserRound } from "lucide-react";

import { AvatarBadge } from "@/components/layout/avatar-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    auth: { user },
    isAuthenticated,
    isReady,
    logout,
  } = useAuth();

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isReady, router]);

  if (!isReady || !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-900/95 text-slate-100 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4 sm:gap-8">
            <Link href="/dashboard" className="truncate text-base font-semibold tracking-wide text-white sm:text-lg">
              CozyTalks
            </Link>
            <div className="hidden items-center gap-6 sm:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-sm transition-colors",
                    pathname === item.href ? "text-white" : "text-slate-300 hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-white">{user.name}</p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
            <AvatarBadge
              seed={user.avatarSeed}
              color={user.avatarColor}
              avatarUrl={user.avatarUrl}
              className="h-9 w-9 text-xs sm:h-10 sm:w-10"
            />
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-2 text-[11px] text-slate-200 transition hover:border-white/20 hover:bg-white/5 sm:gap-2 sm:px-3 sm:text-xs"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="pb-20 pt-16 sm:pb-0">{children}</main>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-slate-900/95 px-3 py-2 text-slate-100 backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-w-[7rem] flex-1 flex-col items-center justify-center rounded-2xl px-3 py-2 text-xs transition",
                  pathname === item.href ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="mb-1 h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
