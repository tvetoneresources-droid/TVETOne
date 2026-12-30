"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type ProfileRequest = { id: string; current_full_name: string; requested_full_name: string; reason: string | null; status: string; admin_notes: string | null; created_at: string };

export default function ContributorProfilePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [requestedName, setRequestedName] = useState("");
  const [reason, setReason] = useState("");
  const [requests, setRequests] = useState<ProfileRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true); setError("");
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) { router.replace("/contributor/login"); return; }
    setEmail(user.email || "");
    const { data, error: profileError } = await supabase.from("profiles").select("full_name,role").eq("id", user.id).single();
    if (profileError) setError("Could not load profile details: " + profileError.message);
    else if (data?.role !== "contributor") { router.replace("/contributor/login"); return; }
    else { setFullName(data.full_name || ""); setRequestedName(data.full_name || ""); }
    const { data: requestData, error: requestError } = await supabase.from("profile_change_requests").select("id,current_full_name,requested_full_name,reason,status,admin_notes,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10);
    if (requestError) setError((v) => v || "Could not load profile change requests: " + requestError.message);
    else setRequests((requestData || []) as ProfileRequest[]);
    setLoading(false);
  }, [router]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  async function submitChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (requestedName.trim().length < 2) { setError("Enter your full name."); return; }
    if (requestedName.trim() === fullName.trim()) { setError("Your requested name is the same as your current name."); return; }
    setSaving(true);
    const { error: rpcError } = await supabase.rpc("request_contributor_profile_change", {
      p_requested_full_name: requestedName.trim(), p_reason: reason.trim() || null,
    });
    setSaving(false);
    if (rpcError) { setError(rpcError.message); return; }
    setMessage("Your profile change request has been sent to an administrator for approval.");
    setReason(""); await loadProfile();
  }

  if (loading) return <div className="rounded-xl bg-white p-8">Loading profile...</div>;
  const pending = requests.find((item) => item.status === "pending");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><p className="text-sm font-semibold text-blue-800">Account</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Profile</h1><p className="mt-1 text-sm text-slate-500">Request changes to your contributor profile. An administrator must approve them before your profile is updated.</p></div>
      {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {message && <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800">{message}</div>}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-slate-900">Current account details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><ProfileField label="Full name" value={fullName || "Not provided"} /><ProfileField label="Email address" value={email || "Not available"} /><ProfileField label="Account type" value="TVETOne Contributor" /></div>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Request a profile change</h2>
        {pending ? <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">You already have a pending request to change your name to <strong>{pending.requested_full_name}</strong>. Wait for an administrator to review it.</p> : <form onSubmit={submitChange} className="mt-4 space-y-4"><Field label="Requested full name"><input required minLength={2} maxLength={120} value={requestedName} onChange={(e) => setRequestedName(e.target.value)} className={inputClass} /></Field><Field label="Reason for the change (optional)"><textarea rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} /></Field><button type="submit" disabled={saving} className="rounded-lg bg-blue-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Submitting request..." : "Submit for administrator approval"}</button></form>}
        <p className="mt-4 text-xs text-slate-500">Your login email cannot be changed here. Contact TVETOne Support if you need help with your sign-in email.</p>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-bold text-slate-900">Profile change history</h2>{requests.length === 0 ? <p className="mt-3 text-sm text-slate-500">You have not submitted any profile change requests.</p> : <div className="mt-4 space-y-3">{requests.map((item) => <div key={item.id} className="rounded-lg bg-slate-50 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-slate-900">{item.current_full_name} → {item.requested_full_name}</p><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "approved" ? "bg-green-100 text-green-800" : item.status === "rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{item.status}</span></div><p className="mt-1 text-xs text-slate-500">{new Date(item.created_at).toLocaleString()}</p>{item.admin_notes && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">Administrator note: {item.admin_notes}</p>}</div>)}</div>}</section>
      <button onClick={loadProfile} className="text-sm font-semibold text-blue-900 hover:underline">Refresh profile</button>
    </div>
  );
}

const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-sm font-semibold text-slate-700">{label}<div className="mt-1">{children}</div></label>; }
function ProfileField({ label, value }: { label: string; value: string }) { return <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 font-semibold text-slate-900">{value}</p></div>; }
