
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    total_resources: 0,
    pending_resources: 0,
    published_resources: 0,
    total_users: 0,
    total_courses: 0,
  });

  useEffect(() => {
    async function loadDashboardStats() {
      const { data, error } = await supabase.rpc(
        "get_admin_dashboard_stats"
      );

      if (error) {
        console.error("Dashboard statistics error:", error);
      } else if (data) {
        setStats(data);
      }

      setLoading(false);
    }

    loadDashboardStats();
  }, []);

  const cards = [
    {
      title: "Total Resources",
      value: stats.total_resources,
      icon: "▤",
      color: "bg-blue-100 text-blue-800",
      href: "/admin/resources",
      description: "View and manage all resources",
    },
    {
      title: "Pending Approvals",
      value: stats.pending_resources,
      icon: "◷",
      color: "bg-orange-100 text-orange-700",
      href: "/admin/approvals",
      description: "Review submitted resources",
    },
    {
      title: "Published Resources",
      value: stats.published_resources,
      icon: "✓",
      color: "bg-green-100 text-green-700",
      href: "/admin/resources",
      description: "Manage published materials",
    },
    {
      title: "Registered Users",
      value: stats.total_users,
      icon: "♙",
      color: "bg-purple-100 text-purple-700",
      href: "/admin/users",
      description: "View registered platform users",
    },
    {
      title: "Total Courses",
      value: stats.total_courses,
      icon: "▣",
      color: "bg-cyan-100 text-cyan-700",
      href: "/admin/courses",
      description: "Manage courses and units",
    },
  ];

  return (
    <div>
      {/* Dashboard welcome */}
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
          <Link
            key={card.title}
            href={card.href}
            className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-md"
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
              {loading ? "..." : card.value.toLocaleString()}
            </p>

            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-slate-400">
                {card.description}
              </p>
              <span className="font-bold text-orange-500 transition group-hover:translate-x-1">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Information sections */}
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
            Quick Access
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Quickly access important areas of your administration portal.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              href="/admin/resources"
              className="rounded-lg bg-slate-100 p-3 text-sm font-semibold text-blue-950 transition hover:bg-orange-50 hover:text-orange-600"
            >
              Resource Management →
            </Link>

            <Link
              href="/admin/approvals"
              className="rounded-lg bg-slate-100 p-3 text-sm font-semibold text-blue-950 transition hover:bg-orange-50 hover:text-orange-600"
            >
              Resource Approvals →
            </Link>

            <Link
              href="/admin/content"
              className="rounded-lg bg-slate-100 p-3 text-sm font-semibold text-blue-950 transition hover:bg-orange-50 hover:text-orange-600"
            >
              Content Management →
            </Link>

            <Link
              href="/admin/users"
              className="rounded-lg bg-slate-100 p-3 text-sm font-semibold text-blue-950 transition hover:bg-orange-50 hover:text-orange-600"
            >
              User Management →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
