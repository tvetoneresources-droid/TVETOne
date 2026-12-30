"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Course = { id: string; course_name: string; qualification_level: string };
type Unit = { id: string; course_id: string; unit_name: string };
type AssessmentBody = { id: string; name: string };
type AssessmentSeries = { id: string; assessment_body_id: string; series_name: string };

const RESOURCE_TYPES = [
  "Notes", "Revision Materials", "Past Papers", "Marking Schemes",
  "Occupational Standards", "Curriculums", "Training Schedules",
];
const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

export default function ContributorUploadPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [bodies, setBodies] = useState<AssessmentBody[]>([]);
  const [series, setSeries] = useState<AssessmentSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resourceType, setResourceType] = useState("Notes");
  const [courseId, setCourseId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [paperType, setPaperType] = useState("");
  const [assessmentBodyId, setAssessmentBodyId] = useState("");
  const [assessmentSeriesId, setAssessmentSeriesId] = useState("");
  const [accessType, setAccessType] = useState<"free" | "paid">("free");
  const [price, setPrice] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function initialise() {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) { router.replace("/contributor/login"); return; }
      const { data: profile, error: profileError } = await supabase
        .from("profiles").select("role").eq("id", user.id).single();
      if (profileError || profile?.role !== "contributor") {
        await supabase.auth.signOut(); router.replace("/contributor/login"); return;
      }
      setUserId(user.id);
      const [courseResult, bodyResult, seriesResult] = await Promise.all([
        supabase.from("courses").select("id,course_name,qualification_level").eq("is_active", true).order("course_name"),
        supabase.from("assessment_bodies").select("id,name").eq("is_active", true).order("name"),
        supabase.from("assessment_series").select("id,assessment_body_id,series_name").eq("is_active", true).order("series_name"),
      ]);
      if (cancelled) return;
      if (courseResult.error) setError("Could not load courses: " + courseResult.error.message);
      else setCourses(courseResult.data || []);
      if (bodyResult.error) setError((v) => v || "Could not load assessment bodies: " + bodyResult.error.message);
      else setBodies(bodyResult.data || []);
      if (seriesResult.error) setError((v) => v || "Could not load assessment series: " + seriesResult.error.message);
      else setSeries(seriesResult.data || []);
      setLoading(false);
    }
    initialise();
    return () => { cancelled = true; };
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    async function loadUnits() {
      setUnits([]); setUnitId("");
      if (!courseId) return;
      const { data, error: unitError } = await supabase
        .from("units").select("id,course_id,unit_name").eq("course_id", courseId).order("unit_name");
      if (cancelled) return;
      if (unitError) setError("Could not load units: " + unitError.message);
      else setUnits(data || []);
    }
    loadUnits();
    return () => { cancelled = true; };
  }, [courseId]);

  const isPaper = resourceType === "Past Papers" || resourceType === "Marking Schemes";
  const matchingSeries = series.filter((item) => item.assessment_body_id === assessmentBodyId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (!file) return setError("Please select a PDF document.");
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) return setError("Only PDF documents are allowed.");
    if (file.size > 5 * 1024 * 1024) return setError("Your PDF must not exceed 5 MB.");
    if (!title.trim()) return setError("Resource title is required.");
    if (description.length > 300) return setError("Description must not exceed 300 characters.");
    if (!courseId) return setError("Please select a course and qualification level.");
    if (resourceType === "Marking Schemes" && !unitId) return setError("Please select the unit for this marking scheme.");
    if (isPaper && (!paperType || !assessmentBodyId || !assessmentSeriesId)) return setError("Please select paper category, assessment body and assessment series.");
    if (accessType === "paid" && (!price || !Number.isFinite(Number(price)) || Number(price) <= 0)) return setError("Enter a valid price greater than zero.");

    let relatedPastPaperId: string | null = null;
    if (resourceType === "Marking Schemes") {
      const { data, error: matchingError } = await supabase.from("resources").select("id")
        .eq("resource_type", "Past Papers").eq("paper_type", paperType)
        .eq("course_id", courseId).eq("unit_id", unitId)
        .eq("assessment_body_id", assessmentBodyId).eq("assessment_series_id", assessmentSeriesId)
        .eq("status", "approved").eq("is_active", true).limit(1).maybeSingle();
      if (matchingError) return setError("Could not verify the matching past paper: " + matchingError.message);
      if (!data) return setError("A matching approved past paper does not exist. Please upload it first and wait for approval.");
      relatedPastPaperId = data.id;
    }

    setUploading(true);
    const resourceId = crypto.randomUUID();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${userId}/${resourceId}/${safeName}`;
    try {
      const { error: uploadError } = await supabase.storage.from("Resources").upload(filePath, file, {
        contentType: "application/pdf", upsert: false,
      });
      if (uploadError) throw new Error(uploadError.message);

      const { error: insertError } = await supabase.from("resources").insert({
        id: resourceId,
        title: title.trim(),
        description: description.trim() || null,
        resource_type: resourceType,
        paper_type: isPaper ? paperType : null,
        course_id: courseId,
        unit_id: unitId || null,
        assessment_body_id: isPaper ? assessmentBodyId : null,
        assessment_series_id: isPaper ? assessmentSeriesId : null,
        related_past_paper_id: relatedPastPaperId,
        access_type: accessType,
        price_kes: accessType === "paid" ? Number(price) : 0,
        file_path: filePath,
        original_file_name: file.name,
        original_file_path: null,
        watermarked_at: null,
        created_by: userId,
        status: "pending",
      });
      if (insertError) {
        await supabase.storage.from("Resources").remove([filePath]);
        throw new Error(insertError.message);
      }

      setMessage("Resource submitted successfully. It is awaiting administrator approval.");
      setTitle(""); setDescription(""); setResourceType("Notes"); setCourseId("");
      setUnitId(""); setPaperType(""); setAssessmentBodyId(""); setAssessmentSeriesId("");
      setAccessType("free"); setPrice(""); setFile(null);
      const fileInput = document.getElementById("resource-file") as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while uploading.");
    } finally { setUploading(false); }
  }

  if (loading) return <div className="rounded-xl bg-white p-8">Loading upload form...</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div><p className="text-sm font-semibold text-blue-800">Contributor workspace</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Add a Resource</h1><p className="mt-1 text-sm text-slate-500">Submit learning material for administrator review and publication.</p></div>
      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <Field label="Resource type"><select value={resourceType} onChange={(e) => { setResourceType(e.target.value); setPaperType(""); setAssessmentBodyId(""); setAssessmentSeriesId(""); }} className={inputClass}>{RESOURCE_TYPES.map((item) => <option key={item}>{item}</option>)}</select></Field>
        <Field label="Course and qualification level"><select required value={courseId} onChange={(e) => setCourseId(e.target.value)} className={inputClass}><option value="">Select course and level</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.course_name} – {course.qualification_level}</option>)}</select></Field>
        <Field label="Unit"><select required={resourceType === "Marking Schemes"} value={unitId} disabled={!courseId || units.length === 0} onChange={(e) => setUnitId(e.target.value)} className={inputClass}><option value="">{resourceType === "Marking Schemes" ? "Select unit" : "No unit / select unit (optional)"}</option>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.unit_name}</option>)}</select></Field>
        {isPaper && <div className="grid gap-4 md:grid-cols-2">
          <Field label="Paper category"><select required value={paperType} onChange={(e) => setPaperType(e.target.value)} className={inputClass}><option value="">Select category</option><option value="Theory">Theory</option><option value="Practical">Practical</option></select></Field>
          <Field label="Assessment body"><select required value={assessmentBodyId} onChange={(e) => { setAssessmentBodyId(e.target.value); setAssessmentSeriesId(""); }} className={inputClass}><option value="">Select assessment body</option>{bodies.map((body) => <option key={body.id} value={body.id}>{body.name}</option>)}</select></Field>
          <Field label="Assessment series"><select required value={assessmentSeriesId} disabled={!assessmentBodyId} onChange={(e) => setAssessmentSeriesId(e.target.value)} className={inputClass}><option value="">Select assessment series</option>{matchingSeries.map((item) => <option key={item.id} value={item.id}>{item.series_name}</option>)}</select></Field>
        </div>}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Access type"><select value={accessType} onChange={(e) => setAccessType(e.target.value as "free" | "paid")} className={inputClass}><option value="free">Free</option><option value="paid">Paid</option></select></Field>
          {accessType === "paid" && <Field label="Price (KSh)"><input type="number" min="1" step="1" required value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} /></Field>}
        </div>
        <Field label="Resource title"><input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="Enter the resource title" /></Field>
        <Field label="Description"><textarea rows={4} maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} placeholder="Briefly describe this learning resource" /><span className="mt-1 block text-right text-xs text-slate-500">{description.length}/300 characters</span></Field>
        <Field label="PDF document"><input id="resource-file" type="file" accept=".pdf,application/pdf" required onChange={(e) => setFile(e.target.files?.[0] || null)} className={inputClass} /><span className="mt-1 block text-xs text-slate-500">PDF only. Maximum file size: 5 MB.</span></Field>
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {message && <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</div>}
        <div className="flex flex-wrap justify-end gap-3"><button type="button" onClick={() => router.push("/contributor/resources")} className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">Cancel</button><button type="submit" disabled={uploading} className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50">{uploading ? "Uploading..." : "Submit Resource for Approval"}</button></div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold text-slate-700">{label}<div className="mt-1">{children}</div></label>;
}
