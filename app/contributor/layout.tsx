"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const navigation = [
  { label: "Dashboard", href: "/contributor", icon: "⌂" },
  { label: "Add a Resource", href: "/contributor/upload", icon: "+" },
  { label: "Resource Management", href: "/contributor/resources", icon: "▤" },
  { label: "Profile", href: "/contributor/profile", icon: "○" },
  { label: "Earnings", href: "/contributor/earnings", icon: "KSh" },
  { label: "Help & Support", href: "/contributor/help", icon: "?" },
];

const standaloneRoutes = [
  "/contributor/login",
  "/contributor/register",
];

export default function ContributorLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  if (standaloneRoutes.includes(pathname)) return <>{children}</>;

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.replace("/contributor/login");
  }

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-blue-950 text-white transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-blue-800 px-6 py-6">
          <Link href="/contributor" className="block" onClick={() => setMobileOpen(false)}>
            <span className="text-2xl font-extrabold tracking-tight">TVET<span className="text-orange-400">One</span></span>
            <span className="mt-1 block text-xs text-blue-200">Contributor Portal</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-blue-300">Workspace</p>
          {navigation.map((item) => {
            const active = item.href === "/contributor"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-white text-blue-950 shadow-sm"
                    : "text-blue-100 hover:bg-blue-900 hover:text-white"
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-sm font-bold">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-blue-800 p-4">
          <Link
            href="/contributor/terms"
            className="mb-3 block px-3 text-xs text-blue-200 hover:text-white"
            onClick={() => setMobileOpen(false)}
          >
            Contributor terms & conditions
          </Link>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-lg border border-blue-700 px-4 py-3 text-left text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60"
          >
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              ☰
            </button>
            <div>
              <p className="text-sm font-bold text-slate-900">Contributor workspace</p>
              <p className="text-xs text-slate-500">Manage your learning resources and submissions</p>
            </div>
          </div>
          <Link href="/" className="text-sm font-semibold text-blue-900 hover:underline">Visit TVETOne</Link>
        </header>

        <div className="mx-auto w-full max-w-7xl p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}
