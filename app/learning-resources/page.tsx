
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";


type Resource = {
  id: string;
  title: string;
  course: string;
  level: string;
  unit: string;
  type: string;
  filePath: string | null;
  accessType: string;
  price: number;
};



export default function LearningResources() {
async function viewResource(resourceId: string) {
  const { data, error } = await supabase.functions.invoke(
    "get-resource-download",
    {
      body: { resourceId },
    }
  );

  if (error) {
  console.error("Resource download error:", error);

  let message = error.message;

  if (error.context instanceof Response) {
    message = await error.context.text();
  }

  alert("Download error: " + message);
  return;
}
  if (data?.paymentRequired) {
    alert(
      `This resource requires payment of KSh ${data.price}. Payment functionality is coming soon.`
    );
    return;
  }

  if (data?.downloadUrl) {
    window.open(data.downloadUrl, "_blank");
    return;
  }

  alert(data?.error || "Unable to open this resource.");
}
const [resources, setResources] = useState<Resource[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  async function loadResources() {
    const { data, error } = await supabase
      .from("resources")
      .select(`
        id,
        title,
        resource_type,
        file_path,
        access_type,
        price_kes,
        courses (
          course_name,
          qualification_level
        ),
        units (
          unit_name
        )
      `)
      .eq("status", "approved")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading resources:", error);
      setResources([]);
    } else {
      const formattedResources = (data || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        course: item.courses?.course_name || "Unknown Course",
        level: item.courses?.qualification_level || "Unknown Level",
        unit: item.units?.unit_name || "General",
        type: item.resource_type,
        filePath: item.file_path,
        accessType: item.access_type,
        price: Number(item.price_kes),
      }));

      setResources(formattedResources);
    }

    setLoading(false);
  }

  loadResources();
}, []);

  const [course, setCourse] = useState("All");
  const [level, setLevel] = useState("All");
  const [unit, setUnit] = useState("");
  const [type, setType] = useState("All");
  const [searched, setSearched] = useState(false);
const availableUnits = Array.from(
  new Set(
    resources
      .filter(
        (resource) =>
          (course === "All" || resource.course === course) &&
          (level === "All" || resource.level === level)
      )
      .map((resource) => resource.unit)
  )
).sort();
  const filteredResources = resources.filter((resource) => {
  return (
    (course === "All" || resource.course === course) &&
    (level === "All" || resource.level === level) &&
    (unit === "" || resource.unit === unit) &&
    (type === "All" || resource.type === type)
  );
});

  return (
    <main className="min-h-screen bg-slate-50">
      
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="rounded-2xl bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-bold text-blue-950">
            Search Learning Resources
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Filter resources by resource type, course, qualification level
            or unit.
          </p>
<div>
  <label className="mb-2 block text-sm font-bold">
    Type of Learning Resource
  </label>

  <select
    value={type}
    onChange={(e) => setType(e.target.value)}
    className="w-full rounded-lg border p-3"
  >
    <option value="All">All Learning Resources</option>
    <option value="Study Notes">Study Notes</option>
<option value="Learning Plans">Learning Plans</option>
    <option value="Revision Materials">Revision Materials</option>
    <option value="Tutorials">Tutorials</option>
    <option value="Online Classes">Online Classes</option>
    <option value="Links">Useful Links</option>
    <option value="Library">Digital Library</option>
    <option value="Occupational Standards">Occupational Standards</option>
    <option value="Curriculums">Curriculums</option>
    <option value="Training Schedules">Training Schedules</option>
  </select>
</div>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold">
                Course
              </label>
              <select
                value={course}
                onChange={(e) => {
  setCourse(e.target.value);
  setUnit("");
}}
                className="w-full rounded-lg border p-3"
              >
                <option value="All">All Courses</option>
<option value="Fashion Design">Fashion Design</option>
<option value="Civil Engineering">Civil Engineering</option>
<option value="Electrical Engineering">Electrical Engineering</option>
<option value="Information Technology">Information Technology</option>
<option value="Food and Beverage">Food and Beverage</option>
<option value="Cosmetology">Cosmetology</option>
	<option value="Accommodation Operations">Accommodation Operations</option>
<option value="Building Technology">Building Technology</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Qualification Level
              </label>
              <select
                value={level}
                onChange={(e) => {
  setLevel(e.target.value);
  setUnit("");
}}
                className="w-full rounded-lg border p-3"
              >
                <option value="All">All Levels</option>
                <option>Level 3</option>
                <option>Level 4</option>
                <option>Level 5</option>
                <option>Level 6</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Unit of Competency
              </label>
              <select
  value={unit}
  onChange={(e) => setUnit(e.target.value)}
  className="w-full rounded-lg border p-3"
>
  <option value="">All Available Units</option>

  {availableUnits.map((availableUnit) => (
    <option key={availableUnit} value={availableUnit}>
      {availableUnit}
    </option>
  ))}
</select>
            </div>

           


          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => setSearched(true)}
              className="rounded-lg bg-orange-500 px-8 py-3 font-bold text-white hover:bg-orange-600"
            >
              Search Resources
            </button>

            <button
              onClick={() => {
                setCourse("All");
                setLevel("All");
                setUnit("");
                setType("All");
                setSearched(false);
              }}
              className="rounded-lg border px-8 py-3 font-bold text-slate-700 hover:bg-slate-100"
            >
              Clear Filters
            </button>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-extrabold text-blue-950">
            {searched ? "Search Results" : "Available Resources"}
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            {filteredResources.length} resource(s) found
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => (
  <div
    key={resource.title}
    className="rounded-xl border bg-white p-6 shadow-sm"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">

      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
        {resource.type}
      </span>

      {resource.filePath ? (
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
          Available
        </span>
      ) : (
        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
          Coming Soon
        </span>
      )}

    </div>

    <h3 className="mt-5 text-lg font-bold text-blue-950">
      {resource.title}
    </h3>

    <div className="mt-4 space-y-2 text-sm text-slate-600">
      <p>Course: {resource.course}</p>
      <p>Level: {resource.level}</p>
      <p>Unit: {resource.unit}</p>
    </div>

    {resource.filePath ? (
  <button
    onClick={() => viewResource(resource.id)}
    className="mt-6 inline-block font-bold text-orange-600 hover:text-orange-700"
  >
    View Resource →
  </button>
) : (
  <span className="mt-6 inline-block text-slate-500">
    File not available
  </span>
)}
  </div>
))}

            {filteredResources.length === 0 && (
              <div className="col-span-full rounded-xl bg-white p-8 text-center">
                <p className="font-bold text-slate-700">
                  No matching resources found.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search filters.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
