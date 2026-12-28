

"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
const resources = [
  {
    icon: "📄",
    title: "Past Papers",
    description: "Access TVET assessment papers and previous examination questions.",
    link: "/past-papers",
  },
  {
    icon: "📝",
    title: "Marking Schemes",
    description: "Get marking guides for different courses, units and assessment series.",
    link: "/marking-schemes",
    premium: true,
  },
  {
    icon: "📚",
    title: "Learning Resources",
    description: "Explore study notes, learning plans and revision materials.",
    link: "/learning-resources",
  },
  {
    icon: "📢",
    title: "Circulars",
    description: "Stay updated with the latest TVET notices and announcements.",
    link: "/circulars",
  },
  {
    icon: "🏫",
    title: "TVET Institutions",
    description: "Discover TVET colleges and training institutions across Kenya.",
    link: "/tvet-institutions",
  },
  {
    icon: "🛠️",
    title: "Industrial Attachment",
    description: "Find opportunities to gain practical workplace experience.",
    link: "/industrial-attachment",
  },
  {
    icon: "💼",
    title: "Job Opportunities",
    description: "Explore career opportunities and employment vacancies.",
    link: "/job-opportunities",
  },
  {
  icon: "⭐",
  title: "Paid Learning Resources",
  description: "Purchase quality learning materials, revision notes and other selected resources.",
  link: "/learning-resources",
},
];
type PastPaperCourse = {
  course_name: string;
  qualification_level: string;
};
type MarketplaceResource = {
  id: string;
  title: string;
  description: string | null;
  resource_type: string;
  access_type: "free" | "paid";
  price_kes: number | null;

  // These belong directly to the resource
  original_file_name: string | null;
  file_path: string | null;

  courses: Relation<{
    course_name: string;
    qualification_level: string;
  }>;

  units: Relation<{
    unit_name: string;
  }>;

  assessment_bodies: Relation<{
    name: string;
  }>;

  assessment_series: Relation<{
    series_name: string;
  }>;
};

type Relation<T> = T | T[] | null;

type PastPaper = {
  id: string;
  courses: Relation<PastPaperCourse>;
};

function getRelation<T>(value: Relation<T>): T | null {
  if (Array.isArray(value)) return value[0] || null;
  return value;
}
const marketplaceCategories = [
  "All Resources",
  "Past Papers",
  "Marking Schemes",
  "Notes",
  "Revision Materials",
  "Occupational Standards",
  "Curriculums",
  "Training Schedules",
];
export default function Home() {
   const [pastPaperCourses, setPastPaperCourses] = useState<
    { course_name: string; qualification_level: string }[]
  >([]);

  const [papersLoading, setPapersLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All Resources");
  const [papersError, setPapersError] = useState("");
  const [marketplaceResources, setMarketplaceResources] = useState<
  MarketplaceResource[]
>([]);
const [resourcesLoading, setResourcesLoading] = useState(true);
const [resourcesError, setResourcesError] = useState("");
const [selectedResource, setSelectedResource] =
  useState<MarketplaceResource | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All Courses");
const [selectedLevel, setSelectedLevel] = useState("All Levels");
const [selectedUnit, setSelectedUnit] = useState("All Units");
const [selectedAccess, setSelectedAccess] = useState("All");
const [maxPrice, setMaxPrice] = useState("");
const [appliedMaxPrice, setAppliedMaxPrice] = useState("");
const [selectedFormat, setSelectedFormat] = useState("All Formats"); 

  useEffect(() => {
    async function loadPastPaperCourses() {
      setPapersLoading(true);
      setPapersError("");

      const { data, error } = await supabase
        .from("resources")
        .select(`
          id,
          courses(course_name, qualification_level)
        `)
        .eq("resource_type", "Past Papers")
        .eq("status", "approved")
        .eq("is_active", true);

      if (error) {
        setPapersError(error.message);
        setPastPaperCourses([]);
      } else {
        const uniqueCourses = new Map<
          string,
          { course_name: string; qualification_level: string }
        >();

        ((data || []) as unknown as PastPaper[]).forEach((paper) => {
          const course = getRelation(paper.courses);

          if (course) {
            const key = `${course.course_name}-${course.qualification_level}`;
            uniqueCourses.set(key, course);
          }
        });

        setPastPaperCourses(
          Array.from(uniqueCourses.values()).sort((a, b) =>
            a.course_name.localeCompare(b.course_name)
          )
        );
      }

      setPapersLoading(false);
    }

    loadPastPaperCourses();
  }, []);
  useEffect(() => {
  async function loadMarketplaceResources() {
    setResourcesLoading(true);
    setResourcesError("");

    const { data, error } = await supabase
      .from("resources")
      .select(`
        id,
        title,
        description,
        resource_type,
        access_type,
        price_kes,
        original_file_name,
        file_path,
        courses(course_name, qualification_level),
        units(unit_name),
        assessment_bodies(name),
        assessment_series(series_name)
      `)
      .eq("status", "approved")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      setResourcesError(error.message);
      setMarketplaceResources([]);
    } else {
      setMarketplaceResources(
        (data || []) as unknown as MarketplaceResource[]
      );
    }

    setResourcesLoading(false);
  }

  loadMarketplaceResources();
}, []);
const courseOptions = Array.from(
  new Set(
    marketplaceResources
      .map((resource) => getRelation(resource.courses)?.course_name)
      .filter((value): value is string => Boolean(value))
  )
).sort();

const levelOptions = Array.from(
  new Set(
    marketplaceResources
      .filter((resource) => {
        const course = getRelation(resource.courses);
        return (
          selectedCourse === "All Courses" ||
          course?.course_name === selectedCourse
        );
      })
      .map((resource) => getRelation(resource.courses)?.qualification_level)
      .filter((value): value is string => Boolean(value))
  )
).sort();

const unitOptions = Array.from(
  new Set(
    marketplaceResources
      .filter((resource) => {
        const course = getRelation(resource.courses);
        return (
          (selectedCourse === "All Courses" ||
            course?.course_name === selectedCourse) &&
          (selectedLevel === "All Levels" ||
            course?.qualification_level === selectedLevel)
        );
      })
      .map((resource) => getRelation(resource.units)?.unit_name)
      .filter((value): value is string => Boolean(value))
  )
).sort();

const formatOptions = Array.from(
  new Set(
    marketplaceResources
      .map((resource) => {
        const fileName = resource.original_file_name || resource.file_path || "";
        return fileName.includes(".")
          ? fileName.split(".").pop()?.toUpperCase()
          : null;
      })
      .filter((value): value is string => Boolean(value))
  )
).sort();

const filteredResources = marketplaceResources.filter((resource) => {
  const course = getRelation(resource.courses);
  const unit = getRelation(resource.units);

  const matchesCategory =
    selectedCategory === "All Resources" ||
    resource.resource_type === selectedCategory;

  const matchesCourse =
    selectedCourse === "All Courses" ||
    course?.course_name === selectedCourse;

  const matchesLevel =
    selectedLevel === "All Levels" ||
    course?.qualification_level === selectedLevel;

  const matchesUnit =
    selectedUnit === "All Units" ||
    unit?.unit_name === selectedUnit;

  const matchesAccess =
    selectedAccess === "All" ||
    resource.access_type === selectedAccess;

  const matchesPrice =
  appliedMaxPrice === "" ||
  resource.access_type === "free" ||
  (resource.price_kes !== null &&
    resource.price_kes <= Number(appliedMaxPrice));

  const fileName = resource.original_file_name || resource.file_path || "";
  const resourceFormat = fileName.includes(".")
    ? fileName.split(".").pop()?.toUpperCase()
    : "";

  const matchesFormat =
    selectedFormat === "All Formats" ||
    resourceFormat === selectedFormat;

  const searchText = [
    resource.title,
    resource.description || "",
    resource.resource_type,
    course?.course_name || "",
    course?.qualification_level || "",
    unit?.unit_name || "",
    getRelation(resource.assessment_bodies)?.name || "",
    getRelation(resource.assessment_series)?.series_name || "",
  ]
    .join(" ")
    .toLowerCase();

  const matchesSearch = searchText.includes(
    searchTerm.trim().toLowerCase()
  );

  return (
    matchesCategory &&
    matchesCourse &&
    matchesLevel &&
    matchesUnit &&
    matchesAccess &&
    matchesPrice &&
    matchesFormat &&
    matchesSearch
  );
});
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      {/* MAIN HEADER */}
      

      {/* HERO SECTION */}
      <section className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-800 px-2 py-2 text-white">
        <div className="mx-auto max-w-5xl text-center">
         
          <h2 className="text-4xl font-extrabold leading-tight md:text-2xl">
            Everything TVET, <span className="text-orange-400">All in One Place.</span>
          </h2>


          <div className="mx-auto mt-9 flex max-w-2xl flex-col gap-1 rounded-xl bg-white p-2 sm:flex-row">
            <input
  type="search"
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  placeholder="Search past papers, courses, units, resources..."
  className="min-w-0 flex-1 rounded-lg px-4 py-3 text-slate-800 outline-none"
/>
            <button className="rounded-lg bg-orange-500 px-8 py-3 font-bold text-white hover:bg-orange-600">
              Search
            </button>
          </div>

          <p className="mt-4 text-sm text-blue-200">
            Learn. Prepare. Connect. Grow.
          </p>
        </div>
      </section>

      {/* MARKETPLACE CATEGORY TABS */}
<section className="bg-white border-b border-slate-200">
  <div className="mx-auto max-w-7xl px-5 py-6">

    <div className="mb-4">
      <p className="mt-1 text-sm text-slate-500">
        Browse resources by category.
      </p>
    </div>

    <div className="flex gap-3 overflow-x-auto pb-3">
      {marketplaceCategories.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => setSelectedCategory(category)}
          className={`shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition ${
            selectedCategory === category
              ? "bg-blue-950 text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-700 hover:border-orange-400 hover:text-orange-600"
          }`}
        >
          {category}
        </button>
      ))}
    </div>

  </div>
</section>
      {/* MARKETPLACE RESOURCE GRID */}
<section className="mx-auto max-w-7xl px-5 py-10">

  <div className="mb-6 flex items-center justify-between">
    <div>
      <h2 className="text-2xl font-extrabold text-blue-950">
        {selectedCategory}
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Explore available TVET learning materials.
      </p>
    </div>

    <span className="text-sm font-semibold text-slate-500">
      {filteredResources.length} resources
    </span>
  </div>

  {resourcesLoading && (
    <p className="py-10 text-center text-slate-500">
      Loading resources...
    </p>
  )}

  {resourcesError && (
    <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
      Could not load resources: {resourcesError}
    </p>
  )}

 {!resourcesLoading &&
  !resourcesError &&
  marketplaceResources.length === 0 && (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <div className="text-4xl">📚</div>
      <h3 className="mt-4 font-bold text-blue-950">
        No resources available yet
      </h3>
      <p className="mt-2 text-sm text-slate-500">
        Approved learning materials will appear here.
      </p>
    </div>
)}    
  {!resourcesLoading && !resourcesError && marketplaceResources.length > 0 && (
   <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">

  {/* FILTER SIDEBAR */}
  <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5">
    <div className="mb-5 flex items-center justify-between">
      <h3 className="text-lg font-extrabold text-blue-950">
        Filter Resources
      </h3>
      <button
        type="button"
        onClick={() => {
          setSelectedCourse("All Courses");
          setSelectedLevel("All Levels");
          setSelectedUnit("All Units");
          setSelectedAccess("All");
          setMaxPrice("");
setAppliedMaxPrice("");
          setSelectedFormat("All Formats");
        }}
        className="text-xs font-bold text-orange-600 hover:text-orange-700"
      >
        Clear All
      </button>
    </div>

    <div className="space-y-5">

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Course
        </label>
        <select
          value={selectedCourse}
          onChange={(e) => {
            setSelectedCourse(e.target.value);
            setSelectedLevel("All Levels");
            setSelectedUnit("All Units");
          }}
          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
        >
          <option>All Courses</option>
          {courseOptions.map((course) => (
            <option key={course} value={course}>{course}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Qualification Level
        </label>
        <select
          value={selectedLevel}
          onChange={(e) => {
            setSelectedLevel(e.target.value);
            setSelectedUnit("All Units");
          }}
          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
        >
          <option>All Levels</option>
          {levelOptions.map((level) => (
            <option key={level} value={level}>{level}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Unit
        </label>
        <select
          value={selectedUnit}
          onChange={(e) => setSelectedUnit(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
        >
          <option>All Units</option>
          {unitOptions.map((unit) => (
            <option key={unit} value={unit}>{unit}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Access Type
        </label>
        <select
          value={selectedAccess}
          onChange={(e) => setSelectedAccess(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
        >
          <option value="All">Free and Paid</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <div>
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    Maximum Price (KSh)
  </label>

  <input
    type="number"
    min="0"
    value={maxPrice}
    onChange={(e) => setMaxPrice(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        setAppliedMaxPrice(maxPrice);
      }
    }}
    placeholder="Enter maximum price"
    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
  />

  <button
    type="button"
    onClick={() => setAppliedMaxPrice(maxPrice)}
    className="mt-2 w-full rounded-lg bg-blue-950 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800"
  >
    Apply Price
  </button>

  <p className="mt-1 text-xs text-slate-400">
    Free resources remain included.
  </p>
</div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Format
        </label>
        <select
          value={selectedFormat}
          onChange={(e) => setSelectedFormat(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
        >
          <option>All Formats</option>
          {formatOptions.map((format) => (
            <option key={format} value={format}>{format}</option>
          ))}
        </select>
      </div>

    </div>
  </aside>

  {/* RESOURCE CARDS */}
  <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
{filteredResources.length === 0 && (
  <p className="col-span-full rounded-lg bg-white p-8 text-center text-sm text-slate-500">
    No resources match your selected filters. Try adjusting your filters.
  </p>
)}
      {filteredResources.map((resource) => {
        const course = getRelation(resource.courses);
        const unit = getRelation(resource.units);
        const body = getRelation(resource.assessment_bodies);
        const series = getRelation(resource.assessment_series);

        return (
          <div
            key={resource.id}
            className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-blue-50 text-3xl">
              {resource.resource_type === "Past Papers"
                ? "📄"
                : resource.resource_type === "Marking Schemes"
                ? "📝"
                : resource.resource_type === "Notes"
                ? "📚"
                : "📁"}
            </div>

            <span className="text-xs font-bold uppercase tracking-wide text-orange-600">
              {resource.resource_type}
            </span>

            <h3 className="mt-2 line-clamp-2 font-bold text-blue-950">
              {resource.title}
            </h3>

            {course && (
              <p className="mt-2 text-xs text-slate-600">
                {course.course_name}
              </p>
            )}

            {course && (
              <p className="mt-1 text-xs text-slate-500">
                {course.qualification_level}
              </p>
            )}

            {unit && (
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                {unit.unit_name}
              </p>
            )}

            {(resource.resource_type === "Past Papers" ||
              resource.resource_type === "Marking Schemes") && (
              <div className="mt-2 text-xs text-slate-500">
                {body && <p>{body.name}</p>}
                {series && <p>{series.series_name}</p>}
              </div>
            )}

            <div className="mt-auto pt-5">
  <div className="mb-3">
    {resource.access_type === "free" ? (
      <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
        FREE
      </span>
    ) : (
      <span className="inline-block rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
        KSh {resource.price_kes ?? "Price unavailable"}
      </span>
    )}
  </div>

  <button
    type="button"
    onClick={() => setSelectedResource(resource)}
    className="w-full rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800"
  >
    Preview Resource
  </button>
</div>
          </div>
        );
      })}

        </div>
  </div>
  )}

</section>
{/* RESOURCE PREVIEW MODAL */}
{selectedResource && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6"
    onClick={() => setSelectedResource(null)}
  >
    <div
      className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-orange-600">
            {selectedResource.resource_type}
          </span>

          <h2 className="mt-2 text-2xl font-extrabold text-blue-950">
            {selectedResource.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setSelectedResource(null)}
          className="rounded-lg px-3 py-1 text-2xl text-slate-500 hover:bg-slate-100"
          aria-label="Close preview"
        >
          ×
        </button>
      </div>

      <div className="mt-6 space-y-4">
        <div className="rounded-xl bg-slate-50 p-4">
          <h3 className="font-bold text-blue-950">Resource description</h3>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            {selectedResource.description || "No description provided."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Course</p>
            <p className="font-semibold text-slate-800">
              {getRelation(selectedResource.courses)?.course_name || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Qualification Level</p>
            <p className="font-semibold text-slate-800">
              {getRelation(selectedResource.courses)?.qualification_level || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Unit</p>
            <p className="font-semibold text-slate-800">
              {getRelation(selectedResource.units)?.unit_name || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Assessment Body</p>
            <p className="font-semibold text-slate-800">
              {getRelation(selectedResource.assessment_bodies)?.name || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Assessment Series</p>
            <p className="font-semibold text-slate-800">
              {getRelation(selectedResource.assessment_series)?.series_name || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Access</p>
            <p className="font-bold text-slate-800">
              {selectedResource.access_type === "free"
                ? "Free"
                : `KSh ${selectedResource.price_kes ?? "Price unavailable"}`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
  <button
    type="button"
    onClick={async () => {
  if (selectedResource.access_type === "paid") {
    alert("Payment integration is coming soon. You cannot download this resource until payment is completed.");
    return;
  }

  try {
    const { data, error } = await supabase.functions.invoke(
      "get-resource-download",
      {
        body: {
          resourceId: selectedResource.id,
        },
      }
    );

    if (error) {
      console.error("Download error:", error);
      alert("Unable to download this resource. Please try again.");
      return;
    }

    if (!data?.success || !data?.downloadUrl) {
      alert(data?.error || "Unable to prepare the download.");
      return;
    }

    window.open(data.downloadUrl, "_blank", "noopener,noreferrer");

  } catch (error) {
    console.error("Unexpected download error:", error);
    alert("An unexpected error occurred. Please try again.");
  }
}}
    className="rounded-lg bg-green-600 px-5 py-2.5 font-bold text-white shadow-sm hover:bg-green-700"
  >
    {selectedResource.access_type === "free"
      ? "Download Resource"
      : "Proceed to Purchase"}
  </button>

  <button
    type="button"
    onClick={() => setSelectedResource(null)}
    className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
  >
    Close Preview
  </button>
</div>
    </div>
  </div>
)}
      {/* ABOUT */}
      <section id="about" className="px-5 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-extrabold text-blue-950">About TVETOne</h2>
          <p className="mt-5 leading-8 text-slate-600">
            TVETOne is a digital resource hub designed to connect learners, trainers
            and stakeholders with useful technical and vocational education resources,
            information and opportunities.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-blue-950 px-5 py-10 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-2xl font-extrabold">TVETOne</h2>
            <p className="mt-3 text-sm leading-6 text-blue-200">
              Your gateway to TVET learning, information and opportunities in Kenya.
            </p>
          </div>
          <div>
            <h3 className="font-bold">Quick Links</h3>
            <div className="mt-3 grid gap-2 text-sm text-blue-200">
              <a href="/past-papers">Past Papers</a>
              <a href="/marking-schemes">Marking Schemes</a>
              <a href="/learning-resources">Learning Resources</a>
              <a href="#jobs">Job Opportunities</a>
            </div>
          </div>
          <div>
            <h3 className="font-bold">Get in Touch</h3>
            <p className="mt-3 text-sm text-blue-200">Contact information coming soon.</p>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-blue-800 pt-5 text-center text-sm text-blue-300">
         Copyright TVETOne. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
