
"use client";

import { useEffect, useMemo, useState } from "react";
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

type Relation<T> = T | T[] | null;

type PastPaper = {
  id: string;
  title: string;
  description: string | null;
  resource_type: string;
  paper_type: string | null;
  assessment_body_id: string | null;
  assessment_series_id: string | null;
  access_type: string;
  price_kes: number;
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
type MarkingScheme = {
  id: string;
  title: string;
  related_past_paper_id: string;
  access_type: string;
  price_kes: number;
};

function getRelation<T>(value: Relation<T>): T | null {
  if (Array.isArray(value)) return value[0] || null;
  return value;
}

export default function PastPapers() {
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [markingSchemes, setMarkingSchemes] = useState<MarkingScheme[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [bodies, setBodies] = useState<AssessmentBody[]>([]);
  const [series, setSeries] = useState<AssessmentSeries[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [bodyId, setBodyId] = useState("");
  const [seriesId, setSeriesId] = useState("");
  const [paperType, setPaperType] = useState("");
  const [courseName, setCourseName] = useState("");
  const [level, setLevel] = useState("");
  const [unitId, setUnitId] = useState("");

  useEffect(() => {
    async function loadPastPapers() {
      setLoading(true);
      setError("");

      
const [
  paperResult,
  markingSchemeResult,
  courseResult,
  unitResult,
  bodyResult,
  seriesResult,
] = await Promise.all([
  // 1. Past Papers
  supabase
    .from("resources")
    .select(`
      id,
      title,
      description,
      resource_type,
      paper_type,
      assessment_body_id,
      assessment_series_id,
      access_type,
      price_kes,
      file_path,
      courses(course_name, qualification_level),
      units(unit_name),
      assessment_bodies(name),
      assessment_series(series_name)
    `)
    .eq("resource_type", "Past Papers")
    .eq("status", "approved")
    .eq("is_active", true)
    .order("created_at", { ascending: false }),

  // 2. Marking Schemes
  supabase
    .from("resources")
    .select(`
      id,
      title,
      related_past_paper_id,
      access_type,
      price_kes
    `)
    .eq("resource_type", "Marking Schemes")
    .eq("status", "approved")
    .eq("is_active", true)
    .not("related_past_paper_id", "is", null),

  // 3. Courses
  supabase
    .from("courses")
    .select("id, course_name, qualification_level")
    .eq("is_active", true)
    .order("course_name"),

  // 4. Units
  supabase
    .from("units")
    .select("id, course_id, unit_name")
    .order("unit_name"),

  // 5. Assessment Bodies
  supabase
    .from("assessment_bodies")
    .select("id, name")
    .eq("is_active", true)
    .order("name"),

  // 6. Assessment Series
  supabase
    .from("assessment_series")
    .select("id, assessment_body_id, series_name")
    .eq("is_active", true)
    .order("series_name"),
]);


      if (
        paperResult.error ||
        markingSchemeResult.error ||
        courseResult.error ||
        unitResult.error ||
        bodyResult.error ||
        seriesResult.error
      ) {
        setError(
          paperResult.error?.message ||
          markingSchemeResult.error?.message ||
          courseResult.error?.message ||
          unitResult.error?.message ||
          bodyResult.error?.message ||
          seriesResult.error?.message ||
          "Could not load past papers."
        );
      } else {
        setPapers((paperResult.data || []) as unknown as PastPaper[]);
        setMarkingSchemes((markingSchemeResult.data || []) as MarkingScheme[]);
        setCourses(courseResult.data || []);
        setUnits(unitResult.data || []);
        setBodies(bodyResult.data || []);
        setSeries(seriesResult.data || []);
      }

      setLoading(false);
    }

    loadPastPapers();
  }, []);

  const availableCourseNames = useMemo(
    () => [...new Set(courses.map((course) => course.course_name))].sort(),
    [courses]
  );

  const availableLevels = useMemo(
    () =>
      courses
        .filter((course) =>
          !courseName || course.course_name === courseName
        )
        .map((course) => course.qualification_level)
        .filter((value, index, array) => array.indexOf(value) === index)
        .sort(),
    [courses, courseName]
  );

  const selectedCourse = courses.find(
    (course) =>
      course.course_name === courseName &&
      course.qualification_level === level
  );

  const availableUnits = units.filter(
    (unit) => unit.course_id === selectedCourse?.id
  );

  const availableSeries = series.filter(
    (item) => item.assessment_body_id === bodyId
  );

  const filteredPapers = papers.filter((paper) => {
    const course = getRelation(paper.courses);
    const unit = getRelation(paper.units);

    const matchesSearch =
      !search ||
      paper.title.toLowerCase().includes(search.toLowerCase()) ||
      (course?.course_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (unit?.unit_name || "").toLowerCase().includes(search.toLowerCase());
const matchesPaperType =
  !paperType || paper.paper_type === paperType;

    const matchesBody =
      !bodyId || paper.assessment_body_id === bodyId;

    const matchesSeries =
      !seriesId || paper.assessment_series_id === seriesId;

    const matchesCourse =
      !courseName || course?.course_name === courseName;

    const matchesLevel =
      !level || course?.qualification_level === level;

    const matchesUnit =
      !unitId || unitId === paperUnitId(paper);

    return (
      matchesSearch &&
      matchesPaperType &&
      matchesBody &&
      matchesSeries &&
      matchesCourse &&
      matchesLevel &&
      matchesUnit
    );
  });

  function paperUnitId(paper: PastPaper) {
    const unit = getRelation(paper.units);
    return units.find(
      (item) => item.unit_name === unit?.unit_name
    )?.id || "";
  }

  async function viewPaper(resourceId: string) {
    const { data, error } = await supabase.functions.invoke(
      "get-resource-download",
      {
        body: { resourceId },
      }
    );

    if (error) {
      alert(
        "Unable to open this paper. Please try again later. " +
        error.message
      );
      return;
    }

    if (data?.paymentRequired) {
      alert(
        `Payment of KSh ${data.price} is required before downloading this paper.`
      );
      return;
    }

    if (data?.downloadUrl) {
      window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
    } else {
      alert(data?.error || "Unable to prepare the download.");
    }
  }
  async function viewMarkingScheme(resourceId: string) {
  const { data, error } = await supabase.functions.invoke(
    "get-resource-download",
    {
      body: { resourceId },
    }
  );

  if (error) {
    alert("Unable to open the marking scheme. Please try again.");
    return;
  }

  if (data?.paymentRequired) {
    alert(
      `Payment of KSh ${data.price} is required before downloading this marking scheme.`
    );
    return;
  }

  if (data?.downloadUrl) {
    window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
  } else {
    alert(data?.error || "Unable to prepare the download.");
  }
}

  function resetFilters() {
    setSearch("");
    setPaperType("");
    setBodyId("");
    setSeriesId("");
    setCourseName("");
    setLevel("");
    setUnitId("");
  }

  return (
    <main className="min-h-screen bg-slate-50">

      
      <section className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-blue-950">
  TVET Past Papers
</h1>
          <p className="mt-2 text-slate-600">
            Search and filter assessment papers by assessment body,
            series, course, level and unit.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Search Past Papers
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by paper title, course or unit..."
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>
          

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"><div>
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    Paper Category
  </label>

  <select
    value={paperType}
    onChange={(e) => setPaperType(e.target.value)}
    className="w-full rounded-lg border border-slate-300 p-3"
  >
    <option value="">All paper categories</option>
    <option value="Theory">Theory</option>
    <option value="Practical">Practical</option>
  </select>
</div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Assessment Body
              </label>
              <select
                value={bodyId}
                onChange={(e) => {
                  setBodyId(e.target.value);
                  setSeriesId("");
                }}
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="">All assessment bodies</option>
                {bodies.map((body) => (
                  <option key={body.id} value={body.id}>
                    {body.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Assessment Series
              </label>
              <select
                value={seriesId}
                onChange={(e) => setSeriesId(e.target.value)}
                disabled={!bodyId}
                className="w-full rounded-lg border border-slate-300 p-3 disabled:bg-slate-100"
              >
                <option value="">All series</option>
                {availableSeries.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.series_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Course
              </label>
              <select
                value={courseName}
                onChange={(e) => {
                  setCourseName(e.target.value);
                  setLevel("");
                  setUnitId("");
                }}
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="">All courses</option>
                {availableCourseNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Qualification Level
              </label>
              <select
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setUnitId("");
                }}
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="">All levels</option>
                {availableLevels.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Unit
              </label>
              <select
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
                disabled={!selectedCourse}
                className="w-full rounded-lg border border-slate-300 p-3 disabled:bg-slate-100"
              >
                <option value="">All units</option>
                {availableUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.unit_name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              {filteredPapers.length} paper(s) found
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-orange-600 hover:underline"
            >
              Clear filters
            </button>
          </div>

        </div>

        <div className="mt-8">

          {loading ? (
            <div className="rounded-xl bg-white p-10 text-center text-slate-500">
              Loading past papers...
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-6 text-red-700">
              {error}
            </div>
          ) : filteredPapers.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center shadow-sm">
              <h3 className="text-xl font-bold text-blue-950">
                No past papers found
              </h3>
              <p className="mt-2 text-slate-600">
                There are currently no papers matching your search.
                Try changing your filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">

              {filteredPapers.map((paper) => {
                const course = getRelation(paper.courses);
                const unit = getRelation(paper.units);
                const body = getRelation(paper.assessment_bodies);
                const assessment = getRelation(paper.assessment_series);
                const matchingScheme = markingSchemes.find(
  (scheme) => scheme.related_past_paper_id === paper.id
);

                return (
                  <article
                    key={paper.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-900">
                          {body?.name || "Assessment"}
                        </span>
<span
  className={`ml-2 rounded-full px-3 py-1 text-xs font-semibold ${
    paper.paper_type === "Theory"
      ? "bg-purple-100 text-purple-800"
      : paper.paper_type === "Practical"
      ? "bg-amber-100 text-amber-800"
      : "bg-slate-100 text-slate-600"
  }`}
>
  {paper.paper_type || "Category not specified"}
</span>

                        <h3 className="mt-4 text-lg font-bold text-blue-950">
                          {paper.title}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          paper.access_type === "free"
                            ? "bg-green-100 text-green-800"
                            : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {paper.access_type === "free"
                          ? "Free"
                          : `KSh ${Number(paper.price_kes).toLocaleString()}`}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p>
                        <strong className="text-slate-800">Series:</strong>{" "}
                        {assessment?.series_name || "Not specified"}
                      </p>

                      <p>
                        <strong className="text-slate-800">Course:</strong>{" "}
                        {course?.course_name || "Not specified"}
                      </p>

                      <p>
                        <strong className="text-slate-800">Level:</strong>{" "}
                        {course?.qualification_level || "Not specified"}
                      </p>

                      <p>
                        <strong className="text-slate-800">Unit:</strong>{" "}
                        {unit?.unit_name || "Not specified"}
                      </p>
                    </div>



                    <button
                      type="button"
                      onClick={() => viewPaper(paper.id)}
                      className="mt-5 w-full rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white hover:bg-blue-800"
                    >
                      {paper.access_type === "free"
                        ? "View / Download Paper" 
                        : "View Paper"}
                    </button>
                    {matchingScheme && (
  <button
    type="button"
    onClick={() => viewMarkingScheme(matchingScheme.id)}
    className="mt-3 w-full rounded-lg border-2 border-orange-500 bg-white px-5 py-3 font-semibold text-orange-600 hover:bg-orange-50"
  >
    Get Marking Scheme
  </button>
)}
                  </article>
                );
              })}

            </div>
          )}

        </div>
      </section>
    </main>
  );
}
