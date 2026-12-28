"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type AssessmentBody = {
  id: string;
  name: string;
  is_active: boolean;
};

type Course = {
  id: string;
  course_name: string;
  qualification_level: string;
  assessment_body: string | null;
  assessment_body_id: string | null;
};

type Unit = {
  id: string;
  unit_name: string;
  course_id: string;
};

const emptyCourseForm = {
  course_name: "",
  qualification_level: "",
  assessment_body_id: "",
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [assessmentBodies, setAssessmentBodies] = useState<AssessmentBody[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingCourse, setSavingCourse] = useState(false);
  const [savingUnit, setSavingUnit] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState(emptyCourseForm);

  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [unitName, setUnitName] = useState("");
  const [bulkUnitText, setBulkUnitText] = useState("");
  const [savingBulkUnits, setSavingBulkUnits] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/admin/login";
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      await supabase.auth.signOut();
      window.location.href = "/admin/login";
      return;
    }

    const [coursesResult, unitsResult, bodiesResult] = await Promise.all([
      supabase
        .from("courses")
        .select("id, course_name, qualification_level, assessment_body, assessment_body_id")
        .order("course_name", { ascending: true }),
      supabase
        .from("units")
        .select("id, unit_name, course_id")
        .order("unit_name", { ascending: true }),
      supabase
        .from("assessment_bodies")
        .select("id, name, is_active")
        .order("name", { ascending: true }),
    ]);

    if (coursesResult.error) {
      setError("Could not load courses: " + coursesResult.error.message);
      setCourses([]);
      setUnits([]);
      setAssessmentBodies([]);
      setLoading(false);
      return;
    }

    if (unitsResult.error) {
      setError("Could not load units: " + unitsResult.error.message);
      setCourses((coursesResult.data ?? []) as Course[]);
      setUnits([]);
      setAssessmentBodies((bodiesResult.data ?? []) as AssessmentBody[]);
      setLoading(false);
      return;
    }

    if (bodiesResult.error) {
      setError("Could not load assessment bodies: " + bodiesResult.error.message);
      setCourses((coursesResult.data ?? []) as Course[]);
      setUnits((unitsResult.data ?? []) as Unit[]);
      setAssessmentBodies([]);
      setLoading(false);
      return;
    }

    const loadedCourses = (coursesResult.data ?? []) as Course[];
    setCourses(loadedCourses);
    setUnits((unitsResult.data ?? []) as Unit[]);
    setAssessmentBodies((bodiesResult.data ?? []) as AssessmentBody[]);

    if (
      selectedCourseId &&
      !loadedCourses.some((course) => course.id === selectedCourseId)
    ) {
      setSelectedCourseId("");
    }

    setLoading(false);
  }, [selectedCourseId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedCourse = courses.find(
    (course) => course.id === selectedCourseId
  ) ?? null;

  function assessmentBodyName(course: Course) {
    return (
      assessmentBodies.find((body) => body.id === course.assessment_body_id)?.name ||
      course.assessment_body ||
      "Assessment body not set"
    );
  }

  const visibleCourses = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return courses;

    return courses.filter((course) =>
      [
        course.course_name,
        course.qualification_level,
        course.assessment_body ?? "",
        assessmentBodies.find((body) => body.id === course.assessment_body_id)?.name ?? "",
      ].some((value) => value.toLowerCase().includes(search))
    );
  }, [courses, searchTerm, assessmentBodies]);

  const selectedUnits = useMemo(
    () => units.filter((unit) => unit.course_id === selectedCourseId),
    [units, selectedCourseId]
  );

  function startNewCourse() {
    setEditingCourseId(null);
    setCourseForm(emptyCourseForm);
    setError("");
    setNotice("");
  }

  function startEditCourse(course: Course) {
    setSelectedCourseId(course.id);
    setEditingCourseId(course.id);
    setCourseForm({
      course_name: course.course_name,
      qualification_level: course.qualification_level,
      assessment_body_id:
        course.assessment_body_id ??
        assessmentBodies.find(
          (body) => body.name.toLowerCase() === (course.assessment_body ?? "").toLowerCase()
        )?.id ??
        "",
    });
    setError("");
    setNotice("");
  }

  async function saveCourse() {
    const courseName = courseForm.course_name.trim();
    const level = courseForm.qualification_level.trim();
    const selectedBody = assessmentBodies.find(
      (body) => body.id === courseForm.assessment_body_id
    );

    if (!courseName || !level || !selectedBody) {
      setError("Enter the course name and qualification level, then select an active assessment body.");
      return;
    }

    setSavingCourse(true);
    setError("");
    setNotice("");

    const values = {
      course_name: courseName,
      qualification_level: level,
      // Keep the name for compatibility with existing TVETOne pages.
      assessment_body: selectedBody.name,
      // Store the actual assessment body relationship as well.
      assessment_body_id: selectedBody.id,
    };

    if (editingCourseId) {
      const { error: updateError } = await supabase
        .from("courses")
        .update(values)
        .eq("id", editingCourseId);

      setSavingCourse(false);

      if (updateError) {
        setError("Could not update course: " + updateError.message);
        return;
      }

      setNotice("Course updated successfully.");
      setEditingCourseId(null);
      setCourseForm(emptyCourseForm);
      await loadData();
      return;
    }

    const { data, error: insertError } = await supabase
      .from("courses")
      .insert(values)
      .select("id")
      .single();

    setSavingCourse(false);

    if (insertError) {
      setError("Could not add course: " + insertError.message);
      return;
    }

    setSelectedCourseId(data.id);
    setNotice("Course added successfully. You can now add its units.");
    setCourseForm(emptyCourseForm);
    await loadData();
  }

  async function deleteCourse(course: Course) {
    const [{ count: unitCount, error: unitCountError }, { count: resourceCount, error: resourceCountError }] =
      await Promise.all([
        supabase
          .from("units")
          .select("id", { count: "exact", head: true })
          .eq("course_id", course.id),
        supabase
          .from("resources")
          .select("id", { count: "exact", head: true })
          .eq("course_id", course.id),
      ]);

    if (unitCountError || resourceCountError) {
      setError(
        "Could not check whether this course is in use: " +
          (unitCountError?.message || resourceCountError?.message)
      );
      return;
    }

    if ((unitCount ?? 0) > 0 || (resourceCount ?? 0) > 0) {
      setError(
        "This course cannot be deleted because it has units or learning resources linked to it. Remove or reassign those records first."
      );
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete the course "${course.course_name}" (${course.qualification_level} - ${course.assessment_body})?`
    );
    if (!confirmed) return;

    setProcessingId(course.id);
    setError("");
    setNotice("");

    const { error: deleteError } = await supabase
      .from("courses")
      .delete()
      .eq("id", course.id);

    setProcessingId(null);

    if (deleteError) {
      setError("Could not delete course: " + deleteError.message);
      return;
    }

    if (selectedCourseId === course.id) setSelectedCourseId("");
    if (editingCourseId === course.id) startNewCourse();
    setNotice("Course deleted successfully.");
    await loadData();
  }

  function startNewUnit() {
    setEditingUnitId(null);
    setUnitName("");
    setError("");
    setNotice("");
  }

  function startEditUnit(unit: Unit) {
    setEditingUnitId(unit.id);
    setUnitName(unit.unit_name);
    setError("");
    setNotice("");
  }

  async function saveUnit() {
    const name = unitName.trim();

    if (!selectedCourseId) {
      setError("Select a course before adding a unit.");
      return;
    }

    if (!name) {
      setError("Enter the unit name.");
      return;
    }

    setSavingUnit(true);
    setError("");
    setNotice("");

    if (editingUnitId) {
      const { error: updateError } = await supabase
        .from("units")
        .update({ unit_name: name })
        .eq("id", editingUnitId)
        .eq("course_id", selectedCourseId);

      setSavingUnit(false);

      if (updateError) {
        setError("Could not update unit: " + updateError.message);
        return;
      }

      setNotice("Unit updated successfully.");
      setEditingUnitId(null);
      setUnitName("");
      await loadData();
      return;
    }

    const { error: insertError } = await supabase
      .from("units")
      .insert({
        unit_name: name,
        course_id: selectedCourseId,
      });

    setSavingUnit(false);

    if (insertError) {
      setError("Could not add unit: " + insertError.message);
      return;
    }

    setNotice("Unit added successfully.");
    setUnitName("");
    await loadData();
  }

  // Read an Excel-exported CSV file and load its unit names into the bulk box.
  async function loadUnitsFromCsv(file: File) {
    setError("");
    setNotice("");

    try {
      const text = (await file.text()).replace(/^\uFEFF/, "");
      const rows: string[][] = [];
      let row: string[] = [];
      let cell = "";
      let insideQuotes = false;

      // Small CSV parser that supports quoted values and commas inside names.
      for (let i = 0; i < text.length; i += 1) {
        const character = text[i];

        if (character === '"') {
          if (insideQuotes && text[i + 1] === '"') {
            cell += '"';
            i += 1;
          } else {
            insideQuotes = !insideQuotes;
          }
        } else if (character === "," && !insideQuotes) {
          row.push(cell.trim());
          cell = "";
        } else if (character === "\n" && !insideQuotes) {
          row.push(cell.trim());
          if (row.some((value) => value.trim())) rows.push(row);
          row = [];
          cell = "";
        } else if (character !== "\r") {
          cell += character;
        }
      }

      if (cell.length || row.length) {
        row.push(cell.trim());
        if (row.some((value) => value.trim())) rows.push(row);
      }

      if (rows.length === 0) {
        setError("The selected CSV file does not contain any unit names.");
        return;
      }

      const headerIndex = rows[0].findIndex((value) =>
        ["unit_name", "unit name", "unit", "name"].includes(
          value.trim().toLowerCase()
        )
      );
      const columnIndex = headerIndex >= 0 ? headerIndex : 0;
      const startRow = headerIndex >= 0 ? 1 : 0;
      const names = rows
        .slice(startRow)
        .map((values) => values[columnIndex]?.trim() ?? "")
        .filter(Boolean);

      if (names.length === 0) {
        setError("No unit names were found in the CSV file.");
        return;
      }

      setBulkUnitText(names.join("\n"));
      setNotice(`${names.length} unit names loaded from ${file.name}. Review them, then click Import Units.`);
    } catch (fileError) {
      setError(
        "Could not read the CSV file: " +
          (fileError instanceof Error ? fileError.message : "Unknown error")
      );
    }
  }

  // Add many units to the currently selected course in one database request.
  async function importBulkUnits() {
    if (!selectedCourseId) {
      setError("Select a course before importing units.");
      return;
    }

    const names = bulkUnitText
      .split(/\r?\n/)
      .map((name) => name.trim())
      .filter(Boolean);

    if (names.length === 0) {
      setError("Paste unit names or upload a CSV file first.");
      return;
    }

    const existingNames = new Set(
      selectedUnits.map((unit) => unit.unit_name.trim().toLowerCase())
    );
    const seenNames = new Set<string>();
    const newNames = names.filter((name) => {
      const key = name.toLowerCase();
      if (existingNames.has(key) || seenNames.has(key)) return false;
      seenNames.add(key);
      return true;
    });

    if (newNames.length === 0) {
      setError("No new units to add. The names may already exist under this course or be repeated in your list.");
      return;
    }

    const skippedCount = names.length - newNames.length;
    setSavingBulkUnits(true);
    setError("");
    setNotice("");

    const { error: insertError } = await supabase
      .from("units")
      .insert(
        newNames.map((name) => ({
          unit_name: name,
          course_id: selectedCourseId,
        }))
      );

    setSavingBulkUnits(false);

    if (insertError) {
      setError("Could not import units: " + insertError.message);
      return;
    }

    setBulkUnitText("");
    setEditingUnitId(null);
    setUnitName("");
    setNotice(
      `${newNames.length} units added successfully.${
        skippedCount > 0 ? ` ${skippedCount} duplicate or existing entries were skipped.` : ""
      }`
    );
    await loadData();
  }

  async function deleteUnit(unit: Unit) {
    const { count: linkedCount, error: countError } = await supabase
      .from("resources")
      .select("id", { count: "exact", head: true })
      .eq("unit_id", unit.id);

    if (countError) {
      setError("Could not check whether this unit is in use: " + countError.message);
      return;
    }

    if ((linkedCount ?? 0) > 0) {
      setError(
        "This unit cannot be deleted because learning resources are linked to it. Reassign or remove those resources first."
      );
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete the unit "${unit.unit_name}"?`
    );
    if (!confirmed) return;

    setProcessingId(unit.id);
    setError("");
    setNotice("");

    const { error: deleteError } = await supabase
      .from("units")
      .delete()
      .eq("id", unit.id);

    setProcessingId(null);

    if (deleteError) {
      setError("Could not delete unit: " + deleteError.message);
      return;
    }

    if (editingUnitId === unit.id) startNewUnit();
    setNotice("Unit deleted successfully.");
    await loadData();
  }

  if (loading) {
    return <div className="p-6 text-sm text-slate-600">Loading courses and units...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Courses &amp; Units</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage courses, qualification levels, assessment bodies and their training units.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">
                  {editingCourseId ? "Edit Course" : "Add a Course"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  A course belongs to one assessment body and qualification level.
                </p>
              </div>
              {editingCourseId && (
                <button
                  type="button"
                  onClick={startNewCourse}
                  className="text-sm font-semibold text-slate-600 underline"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Course name
                </label>
                <input
                  value={courseForm.course_name}
                  onChange={(e) => setCourseForm({ ...courseForm, course_name: e.target.value })}
                  placeholder="e.g. Building Technology"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-800"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Qualification level
                </label>
                <input
                  value={courseForm.qualification_level}
                  onChange={(e) => setCourseForm({ ...courseForm, qualification_level: e.target.value })}
                  placeholder="e.g. Level 5, Level 6, Diploma"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-800"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Assessment body
                </label>
                <select
                  value={courseForm.assessment_body_id}
                  onChange={(e) => setCourseForm({ ...courseForm, assessment_body_id: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-800"
                  disabled={assessmentBodies.filter((body) => body.is_active).length === 0}
                >
                  <option value="">Select assessment body</option>
                  {assessmentBodies
                    .filter((body) => body.is_active || body.id === courseForm.assessment_body_id)
                    .map((body) => (
                      <option key={body.id} value={body.id}>
                        {body.name}{body.is_active ? "" : " (Inactive — existing course)"}
                      </option>
                    ))}
                </select>
                <p className="mt-1 text-xs text-slate-500">
                  These options come from Assessment Management. Add or activate bodies there.
                </p>
                {assessmentBodies.length === 0 && (
                  <p className="mt-1 text-xs text-red-600">
                    No assessment bodies are available. Add an active assessment body in Assessment Management first.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => void saveCourse()}
                disabled={savingCourse}
                className="w-full rounded-lg bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingCourse ? "Saving..." : editingCourseId ? "Save Course Changes" : "Add Course"}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">Course List</h2>
                <p className="mt-1 text-xs text-slate-500">{courses.length} courses registered</p>
              </div>
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search courses or body..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm sm:max-w-xs"
              />
            </div>

            {visibleCourses.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
                No courses found. Add your first course above.
              </p>
            ) : (
              <div className="space-y-3">
                {visibleCourses.map((course) => (
                  <article
                    key={course.id}
                    className={`rounded-lg border p-4 ${
                      selectedCourseId === course.id
                        ? "border-blue-800 bg-blue-50/60"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          setEditingUnitId(null);
                          setUnitName("");
                          setError("");
                          setNotice("");
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="font-semibold text-slate-900">{course.course_name}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {course.qualification_level} · {assessmentBodyName(course)}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-blue-800">
                          {selectedCourseId === course.id ? "Selected for unit management" : "Select to manage units"}
                        </p>
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => startEditCourse(course)}
                          className="rounded-md border px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteCourse(course)}
                          disabled={processingId === course.id}
                          className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          {processingId === course.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          {selectedCourse ? (
            <>
              <div className="mb-5 border-b border-slate-100 pb-4">
                <h2 className="font-bold text-slate-900">Manage Training Units</h2>
                <p className="mt-1 text-sm text-slate-600">{selectedCourse.course_name}</p>
                <p className="text-xs text-slate-500">
                  {selectedCourse.qualification_level} · {assessmentBodyName(selectedCourse)}
                </p>
              </div>

              <div className="mb-5 rounded-lg bg-slate-50 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-800">
                    {editingUnitId ? "Edit Unit" : "Add Unit to This Course"}
                  </h3>
                  {editingUnitId && (
                    <button
                      type="button"
                      onClick={startNewUnit}
                      className="text-xs font-semibold text-slate-600 underline"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Unit name
                </label>
                <input
                  value={unitName}
                  onChange={(e) => setUnitName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void saveUnit();
                  }}
                  placeholder="Enter the training unit name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-800"
                />
                <button
                  type="button"
                  onClick={() => void saveUnit()}
                  disabled={savingUnit}
                  className="mt-3 w-full rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                  {savingUnit ? "Saving..." : editingUnitId ? "Save Unit Changes" : "Add Unit"}
                </button>
              </div>

              <div className="mb-5 rounded-lg border border-dashed border-blue-300 bg-blue-50/50 p-4">
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-slate-900">Add Multiple Units</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    Paste unit names below, one per line. You can copy a single column directly from Excel.
                    Alternatively, upload a CSV file exported from Excel. A CSV header named unit_name is recommended.
                  </p>
                </div>

                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Upload CSV from Excel
                </label>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void loadUnitsFromCsv(file);
                    e.target.value = "";
                  }}
                  className="mb-3 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-sm file:font-semibold file:text-blue-900 hover:file:bg-blue-100"
                />

                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Unit names
                </label>
                <textarea
                  rows={7}
                  value={bulkUnitText}
                  onChange={(e) => setBulkUnitText(e.target.value)}
                  placeholder={"Apply Basic Electrical Principles\nPrepare Technical Drawings\nApply Analogue Electronics I\nApply Engineering Mathematics I"}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-800"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {bulkUnitText.split(/\r?\n/).filter((line) => line.trim()).length} unit names ready
                  </span>
                  <button
                    type="button"
                    onClick={() => void importBulkUnits()}
                    disabled={savingBulkUnits || !bulkUnitText.trim()}
                    className="rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingBulkUnits ? "Importing Units..." : "Import Units"}
                  </button>
                </div>
              </div>

              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Units under this course</h3>
                <span className="text-xs text-slate-500">{selectedUnits.length} units</span>
              </div>

              {selectedUnits.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                  No units have been added to this course yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedUnits.map((unit, index) => (
                    <div
                      key={unit.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                          {index + 1}
                        </span>
                        <p className="pt-1 text-sm font-medium text-slate-800">{unit.unit_name}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEditUnit(unit)}
                          className="rounded-md border px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteUnit(unit)}
                          disabled={processingId === unit.id}
                          className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          {processingId === unit.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center text-center">
              <div className="text-4xl">📚</div>
              <h2 className="mt-3 font-bold text-slate-800">Select a course</h2>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Choose a course from the list to add, edit or manage its training units.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
