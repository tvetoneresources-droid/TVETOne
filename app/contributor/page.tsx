
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ContributorDashboard() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [resourceCount, setResourceCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);

  useEffect(() => {
    async function loadDashboard() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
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

      const { data: resources, error } = await supabase
        .from("resources")
        .select("id, status")
        .eq("created_by", user.id);

      if (!error && resources) {
        setResourceCount(resources.length);
        setPendingCount(resources.filter(r => r.status === "pending").length);
        setApprovedCount(resources.filter(r => r.status === "approved").length);
      }

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/contributor/login");
  }

  if (loading) {
    return <div className="p-10">Loading contributor dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-blue-950 text-white px-6 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">TVETOne</h1>
          <p className="text-sm text-blue-200">Contributor Portal</p>
        </div>
        <button onClick={handleLogout} className="bg-white text-blue-950 px-4 py-2 rounded-lg">
          Logout
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Welcome, Contributor
        </h2>
        <p className="text-slate-500 mt-1">{email}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
          <StatCard title="My Resources" value={resourceCount} />
          <StatCard title="Pending Approval" value={pendingCount} />
          <StatCard title="Published Resources" value={approvedCount} />
        </div>

        <section className="bg-white rounded-xl shadow-sm p-6 mt-8">
          <h3 className="text-xl font-semibold text-slate-800">
            Resource Management
          </h3>
          <p className="text-slate-500 mt-2">
            Upload learning materials and track their approval status.
          </p>

          <Link
  href="/contributor/upload"
  className="inline-block mt-5 bg-blue-950 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-800 transition"
>
  + Upload New Resource
</Link>
        </section>
      </main>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <p className="text-slate-500">{title}</p>
      <p className="text-3xl font-bold text-blue-950 mt-3">{value}</p>
    </div>
  );
}
