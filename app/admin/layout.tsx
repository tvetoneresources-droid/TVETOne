
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const navigation = [
  { label: "Dashboard", icon: "▦", href: "/admin" },
  { label: "Resource Management", icon: "▤", href: "/admin/resources" },
  { label: "Courses & Units", icon: "▣", href: "/admin/courses" },
  { label: "Assessment Management", icon: "▤", href: "/admin/assessments" },
  { label: "User Management", icon: "♙", href: "/admin/users" },
  { label: "Payments & Earnings", icon: "KSh", href: "/admin/payments" },
  { label: "Content", icon: "▧", href: "/admin/content" },
  { label: "Settings", icon: "⚙", href: "/admin/settings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Keep the admin login page outside the admin dashboard layout.
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    let active = true;

    async function checkAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (!active) return;

      if (error || profile?.role !== "admin") {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      setEmail(user.email || "");
      setLoading(false);
    }

    checkAdmin();

    return () => {
      active = false;
    };
  }, [isLoginPage, router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="font-semibold text-blue-950">
          Loading TVETOne administration...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 md:flex">

      {/* Mobile menu backdrop */}
      {menuOpen && (
        <button
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-label="Close navigation"
        />
      )}

      {/* Permanent admin sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-blue-950 text-white transition-transform duration-200 md:sticky md:top-0 md:h-screen md:w-64 md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-blue-800 px-6 py-6">
          <Link href="/admin">
            <h1 className="text-2xl font-extrabold tracking-wide">
              TVET<span className="text-orange-400">One</span>
            </h1>
          </Link>
          <p className="mt-1 text-xs tracking-wider text-blue-300">
            ADMINISTRATION PORTAL
          </p>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-blue-400">
            Main Menu
          </p>

          {navigation.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-orange-500 font-semibold text-white shadow"
                    : "text-blue-200 hover:bg-blue-900 hover:text-white"
                }`}
              >
                <span className="w-6 text-center">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-blue-800 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-blue-200 transition hover:bg-blue-900 hover:text-white"
          >
            <span>↪</span>
            <span>Logout</span>
          </button>

          <p className="mt-4 text-center text-xs text-blue-400">
            TVETOne © 2026
          </p>
        </div>
      </aside>

      {/* Admin workspace */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white px-5 py-4 shadow-sm md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg border px-3 py-2 text-xl text-blue-950 md:hidden"
              aria-label="Toggle navigation"
            >
              ☰
            </button>

            <div>
              <h2 className="font-bold text-slate-800">
                Administration Portal
              </h2>
              <p className="text-xs text-slate-500">
                TVETOne Management Centre
              </p>
            </div>
          </div>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Administrator
            </p>
            <p className="max-w-48 truncate text-xs text-slate-500">
              {email}
            </p>
          </div>
        </header>

        <main className="p-5 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
