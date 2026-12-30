"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Course = { id: string; course_name: string; qualification_level: string };
type Unit = { id: string; course_id: string; unit_name: string };
type AssessmentBody = { id: string; name: string };
type AssessmentSeries = { id: string; assessment_body_id: string; series_name: string };
type ContributorResource = {
  id: string;
  title: string;
  description: string | null;
  resource_type: string;
  status: string;
  admin_notes: string | null;
  original_file_name: string | null;
  file_path: string | null;
  created_at: string;
  access_type: string;
  price_kes: number | null;
  course_id: string | null;
  unit_id: string | null;
  paper_type: string | null;
  assessment_body_id: string | null;
  assessment_series_id: string | null;
};
type EditForm = {
  title: string;
  description: string;
  resource_type: string;
  course_id: string;
  unit_id: string;
  paper_type: string;
  assessment_body_id: string;
  assessment_series_id: string;
  access_type: "free" | "paid";
  price_kes: string;
};

const RESOURCE_TYPES = ["Notes", "Revision Materials", "Past Papers", "Marking Schemes", "Occupational Standards", "Curriculums", "Training Schedules"];
const EMPTY_FORM: EditForm = {
  title: "", description: "", resource_type: "Notes", course_id: "", unit_id: "",
  paper_type: "", assessment_body_id: "", assessment_series_id: "", access_type: "free", price_kes: "",
};
const STATUS_ORDER: Record<string, number> = { revision_requested: 0, pending: 1, approved: 2, rejected: 3 };

export default function ContributorResourcesPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [resources, setResources] = useState<ContributorResource[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [bodies, setBodies] = useState<AssessmentBody[]>([]);
  const [series, setSeries] = useState<AssessmentSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [accessFilter, setAccessFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<ContributorResource | null>(null);
  const [form, setForm] = useState<EditForm>(EMPTY_FORM);
  const [replacementFile, setReplacementFile] = useState<File | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) { router.replace("/contributor/login"); return; }

    const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profileError || profile?.role !== "contributor") { await supabase.auth.signOut(); router.replace("/contributor/login"); return; }
    setUserId(user.id);

    const [resourceResult, courseResult, unitResult, bodyResult, seriesResult] = await Promise.all([
      supabase.from("resources").select("id,title,description,resource_type,status,admin_notes,original_file_name,file_path,created_at,access_type,price_kes,course_id,unit_id,paper_type,assessment_body_id,assessment_series_id").eq("created_by", user.id).order("created_at", { ascending: false }),
      supabase.from("courses").select("id,course_name,qualification_level").eq("is_active", true).order("course_name"),
      supabase.from("units").select("id,course_id,unit_name").order("unit_name"),
      supabase.from("assessment_bodies").select("id,name").order("name"),
      supabase.from("assessment_series").select("id,assessment_body_id,series_name").order("series_name"),
    ]);

    if (resourceResult.error) setError("Could not load your resources: " + resourceResult.error.message);
    setResources((resourceResult.data || []) as ContributorResource[]);
    if (courseResult.error) setError((current) => current || "Could not load courses: " + courseResult.error.message);
    else setCourses(courseResult.data || []);
    if (unitResult.error) setError((current) => current || "Could not load units: " + unitResult.error.message);
    else setUnits(unitResult.data || []);
    if (bodyResult.error) setError((current) => current || "Could not load assessment bodies: " + bodyResult.error.message);
    else setBodies(bodyResult.data || []);
    if (seriesResult.error) setError((current) => current || "Could not load assessment series: " + seriesResult.error.message);
    else setSeries(seriesResult.data || []);
    setLoading(false);
  }, [router]);

  const [requestedResourceId, setRequestedResourceId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setStatusFilter(params.get("status") || "all");
    setAccessFilter(params.get("access") || "all");
    setRequestedResourceId(params.get("resource") || "");
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  function beginEdit(resource: ContributorResource) {
    setError(""); setMessage(""); setReplacementFile(null);
    setForm({
      title: resource.title || "", description: resource.description || "",
      resource_type: resource.resource_type || "Notes", course_id: resource.course_id || "",
      unit_id: resource.unit_id || "", paper_type: resource.paper_type || "",
      assessment_body_id: resource.assessment_body_id || "",
      assessment_series_id: resource.assessment_series_id || "",
      access_type: resource.access_type === "paid" ? "paid" : "free",
      price_kes: resource.price_kes == null ? "" : String(resource.price_kes),
    });
    setEditing(resource);
  }

  function updateForm<K extends keyof EditForm>(key: K, value: EditForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    if (!requestedResourceId || loading) return;
    const target = resources.find((resource) => resource.id === requestedResourceId && resource.status === "revision_requested");
    if (target) beginEdit(target);
    setRequestedResourceId("");
  }, [requestedResourceId, loading, resources]);

  async function deleteRevisionRequestedResource(resource: ContributorResource) {
    const confirmed = window.confirm(
      `Delete "${resource.title}"? This will permanently remove your resource submission and its uploaded PDF. This action cannot be undone.`
    );
    if (!confirmed) return;
    setError(""); setMessage(""); setDeletingId(resource.id);
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) throw new Error("Your session has expired. Please sign in again.");
      const response = await fetch("/api/contributor/delete-revision-resource", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ resourceId: resource.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not delete this resource.");
      setMessage(result.storageWarning
        ? `The resource record was deleted, but file cleanup needs administrator attention: ${result.storageWarning}`
        : "Your revision-requested resource was deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this resource.");
    } finally { setDeletingId(null); }
  }

  async function resubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setError(""); setMessage("");

    const title = form.title.trim();
    const description = form.description.trim();
    const isPaper = form.resource_type === "Past Papers" || form.resource_type === "Marking Schemes";
    const price = Number(form.price_kes);

    if (!title) return setError("Resource title is required.");
    if (description.length > 300) return setError("Description must not exceed 300 characters.");
    if (!form.course_id) return setError("Please select the correct course and qualification level.");
    if (form.resource_type === "Marking Schemes" && !form.unit_id) return setError("Please select the unit for this marking scheme.");
    if (isPaper && (!form.paper_type || !form.assessment_body_id || !form.assessment_series_id)) return setError("Please select the paper category, assessment body and series.");
    if (form.access_type === "paid" && (!Number.isFinite(price) || price <= 0)) return setError("Enter a valid price greater than zero.");
    if (!userId) return setError("Your session could not be verified. Please sign in again.");
    if (!replacementFile && !editing.file_path) return setError("This resource has no current PDF. Please upload a replacement PDF.");

    if (replacementFile && (replacementFile.type !== "application/pdf" || !replacementFile.name.toLowerCase().endsWith(".pdf"))) return setError("Only PDF documents are allowed.");
    if (replacementFile && replacementFile.size > 5 * 1024 * 1024) return setError("Your PDF must not exceed 5 MB.");

    setSavingId(editing.id);
    let nextPath = editing.file_path || "";
    let nextName = editing.original_file_name || "resource.pdf";

    if (replacementFile) {
      const safeName = replacementFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      nextPath = `${userId}/${editing.id}/revision-${Date.now()}-${safeName}`;
      nextName = replacementFile.name;
      const { error: uploadError } = await supabase.storage.from("Resources").upload(nextPath, replacementFile, { contentType: "application/pdf", upsert: false });
      if (uploadError) { setSavingId(null); setError("Could not upload the corrected PDF: " + uploadError.message); return; }
    }

    const { error: rpcError } = await supabase.rpc("resubmit_resource_with_details", {
      p_resource_id: editing.id,
      p_file_path: nextPath,
      p_original_file_name: nextName,
      p_title: title,
      p_description: description || null,
      p_resource_type: form.resource_type,
      p_course_id: form.course_id,
      p_unit_id: form.unit_id || null,
      p_paper_type: isPaper ? form.paper_type : null,
      p_assessment_body_id: isPaper ? form.assessment_body_id : null,
      p_assessment_series_id: isPaper ? form.assessment_series_id : null,
      p_access_type: form.access_type,
      p_price_kes: form.access_type === "paid" ? price : 0,
    });

    if (rpcError) {
      if (replacementFile) await supabase.storage.from("Resources").remove([nextPath]);
      setSavingId(null);
      setError("Could not resubmit the resource: " + rpcError.message);
      return;
    }

    let doneMessage = "Your corrected details have been resubmitted for administrator review.";
    if (replacementFile && editing.file_path && nextPath !== editing.file_path) {
      const { error: cleanupError } = await supabase.storage.from("Resources").remove([editing.file_path]);
      if (cleanupError) doneMessage += " The previous PDF could not be removed: " + cleanupError.message;
    }

    setEditing(null); setReplacementFile(null); setSavingId(null); setMessage(doneMessage);
    await loadData();
  }

  const filteredResources = useMemo(() => {
    return [...resources]
      .filter((resource) => statusFilter === "all" || resource.status === statusFilter)
      .filter((resource) => accessFilter === "all" || resource.access_type === accessFilter)
      .filter((resource) => {
        const q = search.trim().toLowerCase();
        return !q || resource.title.toLowerCase().includes(q) || resource.resource_type.toLowerCase().includes(q) || (resource.original_file_name || "").toLowerCase().includes(q);
      })
      .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [resources, statusFilter, accessFilter, search]);

  const editingUnits = units.filter((unit) => unit.course_id === form.course_id);
  const editingSeries = series.filter((item) => item.assessment_body_id === form.assessment_body_id);

  if (loading) return <div className="rounded-xl bg-white p-8 text-slate-600 shadow-sm">Loading your resources...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-blue-800">Contributor workspace</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Resource Management</h1>
          <p className="mt-1 text-sm text-slate-500">Your revision requests appear first, followed by pending and published resources.</p>
        </div>
        <button onClick={loadData} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Refresh</button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {message && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">{message}</div>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FilterButton active={statusFilter === "all"} label="All resources" count={resources.length} onClick={() => setStatusFilter("all")} />
        <FilterButton active={statusFilter === "revision_requested"} label="Revision requested" count={resources.filter((r) => r.status === "revision_requested").length} onClick={() => setStatusFilter("revision_requested")} warning />
        <FilterButton active={statusFilter === "pending"} label="Pending approval" count={resources.filter((r) => r.status === "pending").length} onClick={() => setStatusFilter("pending")} />
        <FilterButton active={statusFilter === "approved"} label="Published" count={resources.filter((r) => r.status === "approved").length} onClick={() => setStatusFilter("approved")} />
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your resources by title, type or filename..." className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm" />
        <select value={accessFilter} onChange={(event) => setAccessFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm">
          <option value="all">All access types</option><option value="free">Free</option><option value="paid">Paid</option>
        </select>
      </div>

      {filteredResources.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">No resources match this filter.</div>
      ) : (
        <div className="space-y-4">
          {filteredResources.map((resource) => (
            <article key={resource.id} className={`rounded-xl border bg-white p-5 shadow-sm ${resource.status === "revision_requested" ? "border-orange-300 ring-1 ring-orange-100" : "border-slate-200"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{resource.title}</h2>
                    <StatusBadge status={resource.status} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{resource.resource_type} · {resource.original_file_name || "PDF document"}</p>
                  <p className="mt-1 text-xs text-slate-400">Submitted {new Date(resource.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold capitalize text-slate-800">{resource.access_type === "paid" ? `KSh ${Number(resource.price_kes || 0).toLocaleString()}` : "Free"}</p>
                  <p className="text-xs text-slate-500">{resource.access_type} resource</p>
                </div>
              </div>

              {resource.status === "revision_requested" && (
                <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
                  <p className="font-semibold text-orange-950">Administrator feedback</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-orange-900">{resource.admin_notes?.trim() || "The administrator requested changes but did not leave written comments. Please contact the administrator for clarification."}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button onClick={() => beginEdit(resource)} className="rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900">Edit details & resubmit</button>
                    <button onClick={() => deleteRevisionRequestedResource(resource)} disabled={deletingId === resource.id} className="rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">{deletingId === resource.id ? "Deleting..." : "Delete this resource"}</button>
                  </div>
                </div>
              )}
              {resource.status === "pending" && <p className="mt-4 text-sm text-amber-700">Your resource is waiting for administrator review.</p>}
              {resource.status === "approved" && <p className="mt-4 text-sm text-green-700">Your resource has been approved and published.</p>}
              {resource.status === "rejected" && <p className="mt-4 whitespace-pre-wrap text-sm text-red-700">{resource.admin_notes || "This resource was rejected. Contact the administrator if you need clarification."}</p>}
            </article>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-3 sm:p-6">
          <form onSubmit={resubmit} className="my-4 w-full max-w-3xl space-y-5 rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-sm font-semibold text-orange-700">Revision response</p><h2 className="mt-1 text-xl font-bold text-slate-900">Edit resource details</h2><p className="mt-1 text-sm text-slate-500">Correct the relevant information. A replacement PDF is optional.</p></div>
              <button type="button" onClick={() => { setEditing(null); setReplacementFile(null); }} className="rounded-lg border px-3 py-2 text-sm">Close</button>
            </div>

            <div className="rounded-lg bg-orange-50 p-4"><p className="text-sm font-semibold text-orange-950">Administrator's feedback</p><p className="mt-1 whitespace-pre-wrap text-sm text-orange-900">{editing.admin_notes || "Please review the resource details and make the necessary corrections."}</p></div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Resource title"><input required value={form.title} onChange={(e) => updateForm("title", e.target.value)} className={inputClass} /></Field>
              <Field label="Resource type"><select value={form.resource_type} onChange={(e) => { const value = e.target.value; setForm((current) => ({ ...current, resource_type: value, paper_type: value === "Past Papers" || value === "Marking Schemes" ? current.paper_type : "", assessment_body_id: value === "Past Papers" || value === "Marking Schemes" ? current.assessment_body_id : "", assessment_series_id: value === "Past Papers" || value === "Marking Schemes" ? current.assessment_series_id : "" })); }} className={inputClass}>{RESOURCE_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}</select></Field>
              <Field label="Course and qualification level"><select required value={form.course_id} onChange={(e) => setForm((current) => ({ ...current, course_id: e.target.value, unit_id: "" }))} className={inputClass}><option value="">Select course and level</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.course_name} – {course.qualification_level}</option>)}</select></Field>
              <Field label="Unit"><select required={form.resource_type === "Marking Schemes"} value={form.unit_id} onChange={(e) => updateForm("unit_id", e.target.value)} disabled={!form.course_id} className={inputClass}><option value="">{form.resource_type === "Marking Schemes" ? "Select unit" : "No unit / select unit (optional)"}</option>{editingUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.unit_name}</option>)}</select></Field>
              {(form.resource_type === "Past Papers" || form.resource_type === "Marking Schemes") && <>
                <Field label="Paper category"><select required value={form.paper_type} onChange={(e) => updateForm("paper_type", e.target.value)} className={inputClass}><option value="">Select category</option><option value="Theory">Theory</option><option value="Practical">Practical</option></select></Field>
                <Field label="Assessment body"><select required value={form.assessment_body_id} onChange={(e) => setForm((current) => ({ ...current, assessment_body_id: e.target.value, assessment_series_id: "" }))} className={inputClass}><option value="">Select assessment body</option>{bodies.map((body) => <option key={body.id} value={body.id}>{body.name}</option>)}</select></Field>
                <Field label="Assessment series"><select required value={form.assessment_series_id} onChange={(e) => updateForm("assessment_series_id", e.target.value)} disabled={!form.assessment_body_id} className={inputClass}><option value="">Select series</option>{editingSeries.map((item) => <option key={item.id} value={item.id}>{item.series_name}</option>)}</select></Field>
              </>}
              <Field label="Access type"><select value={form.access_type} onChange={(e) => setForm((current) => ({ ...current, access_type: e.target.value as "free" | "paid", price_kes: e.target.value === "free" ? "" : current.price_kes }))} className={inputClass}><option value="free">Free</option><option value="paid">Paid</option></select></Field>
              {form.access_type === "paid" && <Field label="Price (KSh)"><input type="number" min="1" step="1" required value={form.price_kes} onChange={(e) => updateForm("price_kes", e.target.value)} className={inputClass} /></Field>}
            </div>

            <Field label="Description"><textarea rows={3} maxLength={300} value={form.description} onChange={(e) => updateForm("description", e.target.value)} className={inputClass} /><span className="mt-1 block text-right text-xs text-slate-500">{form.description.length}/300</span></Field>

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4"><label className="block text-sm font-semibold text-blue-950">Replace PDF (optional)</label><input type="file" accept=".pdf,application/pdf" onChange={(e) => setReplacementFile(e.target.files?.[0] || null)} className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" /><p className="mt-2 text-xs text-slate-600">You can update details only, or upload a corrected PDF. Maximum file size: 5 MB.</p></div>

            {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <div className="flex flex-wrap justify-end gap-3"><button type="button" disabled={savingId === editing.id} onClick={() => { setEditing(null); setReplacementFile(null); }} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700">Cancel</button><button type="submit" disabled={savingId === editing.id} className="rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{savingId === editing.id ? "Saving and resubmitting..." : "Save details & resubmit"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-sm font-semibold text-slate-700">{label}<div className="mt-1">{children}</div></label>; }
function FilterButton({ active, label, count, onClick, warning = false }: { active: boolean; label: string; count: number; onClick: () => void; warning?: boolean }) { return <button type="button" onClick={onClick} className={`rounded-xl border p-4 text-left transition ${active ? "border-blue-900 bg-blue-950 text-white" : warning ? "border-orange-200 bg-orange-50 text-orange-950 hover:border-orange-400" : "border-slate-200 bg-white text-slate-900 hover:border-slate-400"}`}><span className="block text-sm font-semibold">{label}</span><span className="mt-2 block text-2xl font-bold">{count}</span></button>; }
function StatusBadge({ status }: { status: string }) { const styles: Record<string, string> = { revision_requested: "bg-orange-100 text-orange-800", pending: "bg-amber-100 text-amber-800", approved: "bg-green-100 text-green-800", rejected: "bg-red-100 text-red-800" }; const labels: Record<string, string> = { revision_requested: "Revision requested", pending: "Pending approval", approved: "Published", rejected: "Rejected" }; return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-slate-100 text-slate-700"}`}>{labels[status] || status}</span>; }
