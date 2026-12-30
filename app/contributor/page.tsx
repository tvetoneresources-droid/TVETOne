"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type DashboardResource = {
  id: string;
  title: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
  access_type: string;
  price_kes: number | null;
};

export default function ContributorDashboard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState<DashboardResource[]>([]);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      router.replace("/contributor/login");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "contributor") {
      await supabase.auth.signOut();
      router.replace("/contributor/login");
      return;
    }

    setEmail(user.email || "");

    const { data, error: resourceError } = await supabase
      .from("resources")
      .select("id, title, status, admin_notes, created_at, access_type, price_kes")
      .eq("created_by", user.id)
      .order("created_at", { ascending: false });

    if (resourceError) {
      setError("Could not load your resources: " + resourceError.message);
      setResources([]);
    } else {
      setResources((data || []) as DashboardResource[]);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const total = resources.length;
  const revision = resources.filter((r) => r.status === "revision_requested");
  const pending = resources.filter((r) => r.status === "pending").length;
  const published = resources.filter((r) => r.status === "approved").length;
  const paidPublished = resources.filter((r) => r.status === "approved" && r.access_type === "paid").length;

  if (loading) return <div className="rounded-xl bg-white p-8 text-slate-600 shadow-sm">Loading contributor dashboard...</div>;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-blue-800">Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">{email}</p>
        </div>
        <button
          onClick={loadDashboard}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Refresh dashboard
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {revision.length > 0 && (
        <section className="rounded-xl border border-orange-200 bg-orange-50 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-orange-800">Action required</p>
              <h2 className="mt-1 text-xl font-bold text-orange-950">
                {revision.length} resource{revision.length === 1 ? " needs" : "s need"} your attention
              </h2>
              <p className="mt-1 text-sm text-orange-900">Revision requests are shown first so you can respond promptly.</p>
            </div>
            <Link href="/contributor/resources?status=revision_requested" className="rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800">
              Review requests
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {revision.slice(0, 3).map((resource) => (
              <Link
                key={resource.id}
                href={`/contributor/resources?status=revision_requested&resource=${resource.id}`}
                className="block rounded-lg border border-orange-200 bg-white p-4 transition hover:border-orange-400 hover:shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">{resource.title}</p>
                  <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-800">Revision requested</span>
                </div>
                <p className="mt-2 line-clamp-2 whitespace-pre-wrap text-sm text-slate-600">
                  {resource.admin_notes?.trim() || "The administrator requested changes. Open this resource to view and respond."}
                </p>
                <p className="mt-2 text-xs font-semibold text-blue-900">Open resource and edit details →</p>
              </Link>
            ))}
          </div>
          {revision.length > 3 && (
            <Link href="/contributor/resources?status=revision_requested" className="mt-3 inline-block text-sm font-semibold text-orange-900 underline">
              View all {revision.length} revision requests
            </Link>
          )}
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Resource overview</h2>
          <Link href="/contributor/resources" className="text-sm font-semibold text-blue-900 hover:underline">Manage resources →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <DashboardCard title="Total resources" value={String(total)} detail="All your submissions" href="/contributor/resources" accent="blue" />
          <DashboardCard title="Revision requested" value={String(revision.length)} detail="Needs your attention" href="/contributor/resources?status=revision_requested" accent="orange" />
          <DashboardCard title="Pending approval" value={String(pending)} detail="Waiting for review" href="/contributor/resources?status=pending" accent="amber" />
          <DashboardCard title="Published resources" value={String(published)} detail="Approved submissions" href="/contributor/resources?status=approved" accent="green" />
          <DashboardCard title="Paid resources" value={String(paidPublished)} detail="Published resources listed as paid" href="/contributor/resources?access=paid" accent="purple" />
          <DashboardCard title="Total earnings" value="Not available yet" detail="Payment and revenue-share records are not connected" href="/contributor/earnings" accent="slate" />
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Ready to contribute?</h2>
            <p className="mt-1 text-sm text-slate-600">Upload useful TVET learning materials for review and publication.</p>
          </div>
          <Link href="/contributor/upload" className="rounded-lg bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900">+ Add a resource</Link>
        </div>
      </section>
    </div>
  );
}

function DashboardCard({ title, value, detail, href, accent }: {
  title: string; value: string; detail: string; href: string;
  accent: "blue" | "orange" | "amber" | "green" | "purple" | "slate";
}) {
  const accents = {
    blue: "border-l-blue-700",
    orange: "border-l-orange-500",
    amber: "border-l-amber-500",
    green: "border-l-green-600",
    purple: "border-l-purple-600",
    slate: "border-l-slate-400",
  };
  return (
    <Link href={href} className={`rounded-xl border border-slate-200 border-l-4 ${accents[accent]} bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}>
      <p className="text-sm font-semibold text-slate-600">{title}</p>
      <p className="mt-3 text-3xl font-bold text-slate-950">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </Link>
  );
}
