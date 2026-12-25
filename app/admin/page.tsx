
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const navigation = [
  { label: "Dashboard", icon: "▦", href: "/admin", active: true },
  { label: "Resource Management", icon: "▤", href: "/admin/resources" },
  { label: "Resource Approvals", icon: "✓", href: "/admin/approvals" },
  { label: "Courses & Units", icon: "▣", href: "/admin/courses" },
  { label: "Assessment Management", icon: "▤", href: "/admin/assessments" },
  { label: "User Management", icon: "♙", href: "/admin/users" },
  { label: "Payments & Earnings", icon: "KSh", href: "/admin/payments" },
  { label: "Settings", icon: "⚙", href: "/admin/settings" },
];

export default function AdminDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [stats, setStats] = useState({
    total_resources: 0,
    pending_resources: 0,
    published_resources: 0,
    total_users: 0,
    total_courses: 0,
  });

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profileError || profile?.role !== "admin") {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      const { data: dashboardStats, error: statsError } =
        await supabase.rpc("get_admin_dashboard_stats");

      if (statsError) {
        console.error("Dashboard statistics error:", statsError);
      } else if (dashboardStats) {
        setStats(dashboardStats);
      }

      setEmail(user.email || "");
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        Loading TVETOne administration...
      </div>
    );
  }

  const cards = [
    {
      title: "Total Resources",
      value: stats.total_resources,
      icon: "▤",
      color: "bg-blue-100 text-blue-800",
    },
    {
      title: "Pending Approvals",
      value: stats.pending_resources,
      icon: "◷",
      color: "bg-orange-100 text-orange-700",
    },
    {
      title: "Published Resources",
      value: stats.published_resources,
      icon: "✓",
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Registered Users",
      value: stats.total_users,
      icon: "♙",
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Total Courses",
      value: stats.total_courses,
      icon: "▣",
      color: "bg-cyan-100 text-cyan-700",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 md:flex">

      {/* Sidebar */}
      <aside
        className={`${
          menuOpen ? "block" : "hidden"
        } w-full shrink-0 bg-blue-950 text-white md:flex md:min-h-screen md:w-64 md:flex-col`}
      >
        <div className="border-b border-blue-800 px-6 py-6">
          <h1 className="text-2xl font-extrabold tracking-wide">
            TVET<span className="text-orange-400">One</span>
          </h1>
          <p className="mt-1 text-xs tracking-wider text-blue-300">
            ADMINISTRATION PORTAL
          </p>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-blue-400">
            Main Menu
          </p>

          
{navigation.map((item) => (
  <Link
    key={item.label}
    href={item.href}
    onClick={() => setMenuOpen(false)}
    className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
      item.active
        ? "bg-orange-500 font-semibold text-white shadow"
        : "text-blue-200 hover:bg-blue-900 hover:text-white"
    }`}
  >
    <span className="w-6 text-center">{item.icon}</span>
    <span>{item.label}</span>
  </Link>
))}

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

      {/* Main workspace */}
      <div className="min-w-0 flex-1">

        {/* Top bar */}
        <header className="flex items-center justify-between border-b bg-white px-5 py-4 shadow-sm md:px-8">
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
                Administration Dashboard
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

        {/* Dashboard content */}
        <main className="p-5 md:p-8">

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Welcome Back!
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Here's an overview of your TVETOne platform.
              </p>
            </div>

            <div className="rounded-lg bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-500"></span>
              System Online
            </div>
          </div>

          {/* Statistics */}
          <h3 className="mb-4 font-bold text-slate-800">
            Platform Overview
          </h3>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg font-bold ${card.color}`}
                  >
                    {card.icon}
                  </span>
                </div>

                <p className="mt-5 text-3xl font-extrabold text-slate-900">
                  {card.value.toLocaleString()}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Current platform count
                </p>
              </div>
            ))}
          </div>

          {/* Welcome / information section */}
          <div className="mt-8 grid gap-6 lg:grid-cols-2">

            <section className="rounded-xl bg-blue-950 p-7 text-white shadow-sm">
              <p className="text-sm font-semibold text-orange-400">
                TVETOne Administration
              </p>

              <h3 className="mt-3 text-2xl font-bold">
                Manage Kenya's TVET learning resources.
              </h3>

              <p className="mt-3 text-sm leading-6 text-blue-200">
                Manage learning materials, support contributors,
                approve resources and provide students with access
                to quality TVET learning content.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="font-bold text-slate-800">
                Administration Workspace
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Your administration portal is ready. The management
                sections will be connected to the database as we
                develop each module.
              </p>

              <div className="mt-5 rounded-lg bg-orange-50 p-4">
                <p className="text-sm font-semibold text-orange-800">
                  Next development task
                </p>
                <p className="mt-1 text-sm text-orange-700">
                  Resource management and contributor submissions.
                </p>
              </div>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
