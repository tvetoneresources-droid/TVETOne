"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type ProfileRequest = { id: string; user_id: string; current_full_name: string; requested_full_name: string; reason: string | null; status: string; created_at: string };

export default function AdminProfileChangeRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<ProfileRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true); setError("");
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) { router.replace("/admin/login"); return; }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "admin") { router.replace("/admin/login"); return; }
    const { data, error: queryError } = await supabase.from("profile_change_requests")
      .select("id,user_id,current_full_name,requested_full_name,reason,status,created_at")
      .order("created_at", { ascending: false });
    if (queryError) setError("Could not load profile change requests: " + queryError.message);
    else setRequests((data || []) as ProfileRequest[]);
    setLoading(false);
  }, [router]);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  async function review(item: ProfileRequest, action: "approved" | "rejected") {
    const notes = action === "rejected" ? window.prompt("Reason for declining this profile change (optional):") : null;
    if (action === "rejected" && notes === null) return;
    if (action === "approved" && !window.confirm(`Approve the name change to "${item.requested_full_name}"?`)) return;
    setBusyId(item.id); setError(""); setMessage("");
    const { error: rpcError } = await supabase.rpc("review_contributor_profile_change", {
      p_request_id: item.id, p_action: action, p_admin_notes: notes,
    });
    setBusyId(null);
    if (rpcError) { setError("Could not process request: " + rpcError.message); return; }
    setMessage(action === "approved" ? "Profile change approved." : "Profile change declined.");
    await loadRequests();
  }

  if (loading) return <div className="rounded-xl bg-white p-8">Loading profile change requests...</div>;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold text-blue-800">Administration</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Contributor Profile Change Requests</h1><p className="mt-1 text-sm text-slate-500">Review and approve contributor name changes.</p></div><button onClick={loadRequests} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold">Refresh</button></div>
      {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {message && <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800">{message}</div>}
      {requests.length === 0 ? <div className="rounded-xl border bg-white p-10 text-center text-slate-500">No profile change requests found.</div> : <div className="space-y-4">{requests.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wide text-slate-500">Contributor ID</p><p className="mt-1 break-all font-mono text-xs text-slate-700">{item.user_id}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.status === "pending" ? "bg-amber-100 text-amber-800" : item.status === "approved" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{item.status}</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Current name</p><p className="mt-1 font-semibold">{item.current_full_name || "Not provided"}</p></div><div className="rounded-lg bg-blue-50 p-3"><p className="text-xs text-blue-700">Requested name</p><p className="mt-1 font-semibold text-blue-950">{item.requested_full_name}</p></div></div>{item.reason && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">Reason: {item.reason}</p>}<p className="mt-3 text-xs text-slate-500">Submitted {new Date(item.created_at).toLocaleString()}</p>{item.status === "pending" && <div className="mt-4 flex flex-wrap gap-3"><button disabled={busyId === item.id} onClick={() => review(item,"approved")} className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Approve</button><button disabled={busyId === item.id} onClick={() => review(item,"rejected")} className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-800 disabled:opacity-50">Decline</button></div>}</article>)}</div>}
    </div>
  );
}
