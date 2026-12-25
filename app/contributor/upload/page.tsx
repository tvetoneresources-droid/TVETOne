
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Course = {
  id: string;
  course_name: string;
  qualification_level: string;
};

type Unit = {
  id: string;
  course_id: string;
  unit_name: string;
};
type AssessmentBody = {
  id: string;
  name: string;
};

type AssessmentSeries = {
  id: string;
  assessment_body_id: string;
  series_name: string;
};

export default function UploadResourcePage() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [assessmentBodies, setAssessmentBodies] = useState<AssessmentBody[]>([]);
const [assessmentSeries, setAssessmentSeries] = useState<AssessmentSeries[]>([]);
const [assessmentBodyId, setAssessmentBodyId] = useState("");
const [assessmentSeriesId, setAssessmentSeriesId] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resourceType, setResourceType] = useState("Notes");
  const [paperType, setPaperType] = useState("");
  const [matchedPaperId, setMatchedPaperId] = useState("");
const [matchedPaperTitle, setMatchedPaperTitle] = useState("");
const [checkingPaper, setCheckingPaper] = useState(false);
const [matchingPaperMessage, setMatchingPaperMessage] = useState("");
  const [courseId, setCourseId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [accessType, setAccessType] = useState("free");
  const [price, setPrice] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    async function initialise() {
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

      setUserId(user.id);

      const { data, error: courseError } = await supabase
        .from("courses")
        .select("id, course_name, qualification_level")
        .eq("is_active", true)
        .order("course_name");

      if (courseError) {
        setError("Could not load courses. Please refresh the page.");
      } else {
        setCourses(data || []);
      }
const { data: bodies, error: bodyError } = await supabase
  .from("assessment_bodies")
  .select("id, name")
  .eq("is_active", true)
  .order("name");

const { data: series, error: seriesError } = await supabase
  .from("assessment_series")
  .select("id, assessment_body_id, series_name")
  .eq("is_active", true)
  .order("series_name");

if (bodyError || seriesError) {
  setError("Could not load the assessment catalogue.");
} else {
  setAssessmentBodies(bodies || []);
  setAssessmentSeries(series || []);
}
      setLoading(false);
    }

    initialise();
  }, [router]);

  useEffect(() => {
    async function loadUnits() {
      setUnits([]);
      setUnitId("");

      if (!courseId) return;

      const { data, error: unitError } = await supabase
        .from("units")
        .select("id, course_id, unit_name")
        .eq("course_id", courseId)
        .order("unit_name");

      if (unitError) {
        setError("Could not load units for this course.");
      } else {
        setUnits(data || []);
      }
    }

    loadUnits();
  }, [courseId]);
async function checkMatchingPastPaper() {
  setError("");
  setMessage("");
  setMatchedPaperId("");
  setMatchedPaperTitle("");
  setMatchingPaperMessage("");

  if (
    !paperType ||
    !courseId ||
    !unitId ||
    !assessmentBodyId ||
    !assessmentSeriesId
  ) {
    setError(
      "Please select the paper category, course, unit, assessment body and series first."
    );
    return;
  }

  setCheckingPaper(true);

  const { data, error: lookupError } = await supabase
    .from("resources")
    .select("id, title")
    .eq("resource_type", "Past Papers")
    .eq("paper_type", paperType)
    .eq("course_id", courseId)
    .eq("unit_id", unitId)
    .eq("assessment_body_id", assessmentBodyId)
    .eq("assessment_series_id", assessmentSeriesId)
    .eq("status", "approved")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  setCheckingPaper(false);

  if (lookupError) {
    setError("Could not check for an existing past paper. Please try again.");
    return;
  }

  if (!data) {
  setMatchingPaperMessage(
    "No matching approved past paper was found. You must upload the past paper first and wait for administrator approval before uploading its marking scheme."
  );
  return;
}

  setMatchedPaperId(data.id);
  setMatchedPaperTitle(data.title);
  setMessage(`Matching past paper found: ${data.title}`);
  setMatchingPaperMessage(`Matching paper found: ${data.title}`);
}
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!file) {
      setError("Please select a PDF document.");
      return;
    }

    if (file.type !== "application/pdf" ||
        !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF documents are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your PDF must not exceed 5 MB.");
      return;
    }

    if (accessType === "paid" && (!price || Number(price) <= 0)) {
      setError("Enter a valid price greater than zero.");
      return;
    }
const isPaperResource =
  resourceType === "Past Papers" ||
  resourceType === "Marking Schemes";

if (
  isPaperResource &&
  (!assessmentBodyId || !assessmentSeriesId || !paperType)
) {
  setError("Please select the paper category, assessment body and series.");
  return;
}

if (resourceType === "Marking Schemes" && (!courseId || !unitId)) {
  setError("Please select the course, qualification level and unit.");
  return;
}

let relatedPastPaperId: string | null = null;

if (resourceType === "Marking Schemes") {
  const { data: matchingPaper, error: matchingError } = await supabase
    .from("resources")
    .select("id")
    .eq("resource_type", "Past Papers")
    .eq("paper_type", paperType)
    .eq("course_id", courseId)
    .eq("unit_id", unitId)
    .eq("assessment_body_id", assessmentBodyId)
    .eq("assessment_series_id", assessmentSeriesId)
    .eq("status", "approved")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (matchingError) {
    setError("Could not verify the matching past paper.");
    return;
  }

  if (!matchingPaper) {
    setError(
      "A matching approved past paper does not exist. Please upload it first and wait for approval."
    );
    return;
  }

  relatedPastPaperId = matchingPaper.id;
}
    setUploading(true);

    const resourceId = crypto.randomUUID();
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${userId}/${resourceId}/${safeFileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("Resources")
        .upload(filePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { error: insertError } = await supabase
        .from("resources")
        .insert({
          id: resourceId,
          title,
          description,
          resource_type: resourceType,
paper_type:
  resourceType === "Past Papers" ||
  resourceType === "Marking Schemes"
    ? paperType
    : null,
course_id: courseId,
unit_id: unitId || null,
assessment_body_id:
  resourceType === "Past Papers" ||
  resourceType === "Marking Schemes"
    ? assessmentBodyId
    : null,
assessment_series_id:
  resourceType === "Past Papers" ||
  resourceType === "Marking Schemes"
    ? assessmentSeriesId
    : null,
related_past_paper_id: relatedPastPaperId,
access_type: accessType,
          price_kes: accessType === "paid" ? Number(price) : 0,
          file_path: filePath,
          original_file_name: file.name,
          created_by: userId,
          status: "pending",
        });

      if (insertError) {
        throw new Error(insertError.message);
      }

      setMessage("Resource submitted successfully! It is now awaiting administrator approval.");

      setTitle("");
      setDescription("");
      setResourceType("Notes");
setCourseId("");
setUnitId("");
setAssessmentBodyId("");
setAssessmentSeriesId("");
setMatchedPaperId("");
setMatchedPaperTitle("");
setPaperType("");
      setAccessType("free");
      setPrice("");
      setFile(null);

      const fileInput = document.getElementById("resource-file") as HTMLInputElement;
      if (fileInput) fileInput.value = "";

    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return <div className="p-10">Loading upload form...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-blue-950 text-white px-6 py-5">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">TVETOne</h1>
            <p className="text-sm text-blue-200">Contributor Portal</p>
          </div>
          <Link href="/contributor" className="text-sm hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-slate-800">
          Upload Learning Resource
        </h2>
        <p className="text-slate-500 mt-2">
          Submit your learning material for review and publication on TVETOne.
        </p>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mt-6 space-y-5">

          

          <div>
            <label className="block font-medium mb-2">Resource Type</label>
            <select
              value={resourceType}
            onChange={(e) => {
  setResourceType(e.target.value);
  setPaperType("");
  setAssessmentBodyId("");
  setAssessmentSeriesId("");
  setMatchedPaperId("");
  setMatchedPaperTitle("");
  setError("");
  setMessage("");
}}
              className="w-full border rounded-lg p-3"
            >
              <option>Notes</option>
              <option>Revision Materials</option>
              <option>Past Papers</option>
              <option>Marking Schemes</option>
              <option>Occupational Standards</option>
              <option>Curriculums</option>
              <option>Training Schedules</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">Course and Qualification Level</label>
            <select
              required
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full border rounded-lg p-3"
            >
              <option value="">Select course and level</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.course_name} - {course.qualification_level}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">Unit</label>
            <select
  required={resourceType === "Marking Schemes"}
  value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              disabled={!courseId || units.length === 0}
              className="w-full border rounded-lg p-3 disabled:bg-slate-100"
            >
              <option value="">Select unit (optional)</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.unit_name}
                </option>
              ))}
            </select>
          </div>
{(resourceType === "Past Papers" ||
  resourceType === "Marking Schemes") && (
  <>
  <div>
  <label className="block font-medium mb-2">
    Paper Category
  </label>

  <select
    required
    value={paperType}
    onChange={(e) => setPaperType(e.target.value)}
    className="w-full border rounded-lg p-3"
  >
    <option value="">Select paper category</option>
    <option value="Theory">Theory</option>
    <option value="Practical">Practical</option>
  </select>
</div>
    
<div>
  <label className="block font-medium mb-2">
    Assessment Body
  </label>

  <select
    required
    value={assessmentBodyId}
    onChange={(e) => {
      setAssessmentBodyId(e.target.value);
      setAssessmentSeriesId("");
      setMatchedPaperId("");
      setMatchedPaperTitle("");
    }}
    className="w-full border rounded-lg p-3"
  >
    <option value="">Select assessment body</option>

    {assessmentBodies.map((body) => (
      <option key={body.id} value={body.id}>
        {body.name}
      </option>
    ))}
  </select>
</div>


    <div>
      <label className="block font-medium mb-2">
        Assessment Series
      </label>

      <select
        required
        value={assessmentSeriesId}
        onChange={(e) => setAssessmentSeriesId(e.target.value)}
        disabled={!assessmentBodyId}
        className="w-full border rounded-lg p-3 disabled:bg-slate-100"
      >
        <option value="">Select assessment series</option>

        {assessmentSeries
          .filter(
            (item) => item.assessment_body_id === assessmentBodyId
          )
          .map((item) => (
            <option key={item.id} value={item.id}>
              {item.series_name}
            </option>
          ))}
      </select>
    </div>
    {resourceType === "Marking Schemes" && (
  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
    <h3 className="font-semibold text-blue-950">
      Check Existing Past Paper
    </h3>

    <p className="mt-1 text-sm text-slate-600">
      TVETOne will check whether an approved past paper exists
      with the details selected above.
    </p>

    <button
      type="button"
      onClick={checkMatchingPastPaper}
      disabled={checkingPaper}
      className="mt-3 rounded-lg bg-blue-950 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
    >
      {checkingPaper ? "Checking..." : "Check for Matching Past Paper"}
    </button>

    {matchingPaperMessage && (
  <p
    className={`mt-3 rounded-lg p-3 text-sm font-semibold ${
      matchedPaperId
        ? "bg-green-100 text-green-800"
        : "bg-red-100 text-red-800"
    }`}
  >
    {matchingPaperMessage}
  </p>
)}
  </div>
)}
  </>
)}
          <div>
            <label className="block font-medium mb-2">Resource Access</label>
            <select
              value={accessType}
              onChange={(e) => setAccessType(e.target.value)}
              className="w-full border rounded-lg p-3"
            >
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>

          {accessType === "paid" && (
            <div>
              <label className="block font-medium mb-2">Price (KSh)</label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="Enter price in KSh"
              />
            </div>
          )}
<div>
            <label className="block font-medium mb-2">Resource Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded-lg p-3"
              placeholder="Enter the resource title"
            />
          </div>

<div>
            <label className="block font-medium mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded-lg p-3"
              rows={4}
                maxLength={300}
              placeholder="Briefly describe this learning resource"
            />
          </div>
          <p className="mt-1 text-right text-sm text-slate-500">
  {description.length}/300 characters
</p>
          <div>
            <label className="block font-medium mb-2">Upload PDF</label>
            <input
              id="resource-file"
              type="file"
              accept=".pdf,application/pdf"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full border rounded-lg p-3"
            />
            <p className="text-sm text-slate-500 mt-2">
              PDF only. Maximum file size: 5 MB.
            </p>
          </div>

          {error && (
            <p className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
              {error}
            </p>
          )}

          {message && (
            <p className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-blue-950 text-white p-3 rounded-lg font-semibold hover:bg-blue-800 disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Submit Resource for Approval"}
          </button>
        </form>
      </div>
    </main>
  );
}
