
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Resource = {
  id: string;
  title: string;
  description: string | null;
  resource_type: string;
  access_type: string;
  price_kes: number;
  file_path: string | null;
  original_file_name: string | null;
  created_by: string;
  course_id: string;
  unit_id: string | null;
  created_at: string;
  status: string;
  course_name?: string;
  qualification_level?: string;
  unit_name?: string;
  contributor_name?: string;
};

export default function ResourceApprovals() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState<string | null>(null);
  const [filter, setFilter] = useState("pending");

  const loadResources = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/admin/login";
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      window.location.href = "/admin/login";
      return;
    }

    let query = supabase
      .from("resources")
      .select("*")
      .order("created_at", { ascending: false });

    if (filter === "pending") {
      query = query.eq("status", "pending");
    } else if (filter === "approved") {
      query = query.eq("status", "approved");
    } else if (filter === "rejected") {
      query = query.eq("status", "rejected");
    }

    const { data, error: fetchError } = await query;

    if (fetchError) {
      setError(fetchError.message);
      setResources([]);
      setLoading(false);
      return;
    }

    const rows = data || [];

    const courseIds = [...new Set(rows.map((r) => r.course_id))];
    const unitIds = [...new Set(rows.map((r) => r.unit_id).filter(Boolean))] as string[];
    const contributorIds = [...new Set(rows.map((r) => r.created_by))];

    const [coursesResult, unitsResult, profilesResult] = await Promise.all([
      courseIds.length
        ? supabase.from("courses").select("id,course_name,qualification_level").in("id", courseIds)
        : Promise.resolve({ data: [], error: null }),
      unitIds.length
        ? supabase.from("units").select("id,unit_name").in("id", unitIds)
        : Promise.resolve({ data: [], error: null }),
      contributorIds.length
        ? supabase.from("profiles").select("id,full_name").in("id", contributorIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (coursesResult.error || unitsResult.error || profilesResult.error) {
      setError("Some course, unit or contributor details could not be loaded.");
    }

    const courses = coursesResult.data || [];
    const units = unitsResult.data || [];
    const profiles = profilesResult.data || [];

    const enriched = rows.map((resource) => ({
      ...resource,
      course_name: courses.find((c) => c.id === resource.course_id)?.course_name || "Unknown course",
      qualification_level: courses.find((c) => c.id === resource.course_id)?.qualification_level || "",
      unit_name: units.find((u) => u.id === resource.unit_id)?.unit_name || "Not specified",
      contributor_name: profiles.find((p) => p.id === resource.created_by)?.full_name || "Unnamed contributor",
    }));

    setResources(enriched);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  async function updateStatus(resource: Resource, status: "approved" | "rejected") {
    let rejectionReason: string | null = null;

    if (status === "rejected") {
      rejectionReason = window.prompt("Please enter the reason for rejecting this resource:");

      if (rejectionReason === null) return;

      if (!rejectionReason.trim()) {
        window.alert("Please provide a rejection reason.");
        return;
      }
    } else {
      if (!window.confirm(`Approve "${resource.title}"?`)) return;
    }

    setProcessing(resource.id);

    const { error: updateError } = await supabase
      .from("resources")
      .update({
        status,
        rejection_reason: rejectionReason,
        updated_at: new Date().toISOString(),
      })
      .eq("id", resource.id);

    setProcessing(null);

    if (updateError) {
      window.alert("Could not update resource: " + updateError.message);
      return;
    }

    window.alert(
      status === "approved"
        ? "Resource approved successfully."
        : "Resource rejected successfully."
    );

    await loadResources();
  }

  async function previewResource(resource: Resource) {
    if (!resource.file_path) {
      window.alert("No PDF file has been attached to this resource.");
      return;
    }

    const { data, error } = await supabase.storage
      .from("Resources")
      .createSignedUrl(resource.file_path, 300);

    if (error || !data?.signedUrl) {
      window.alert("Could not open the PDF: " + (error?.message || "Unknown error"));
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  const pendingCount = resources.filter((r) => r.status === "pending").length;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-blue-950 px-6 py-5 text-white">
        <div>
          <h1 className="text-xl font-bold">
            TVET<span className="text-orange-400">One</span>
          </h1>
          <p className="text-xs text-blue-200">Resource Approval Centre</p>
        </div>

        <Link
          href="/admin"
          className="rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
        >
          ← Back to Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-5 md:p-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Resource Approvals
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review learning materials submitted by contributors.
            </p>
          </div>

          <button
            onClick={loadResources}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            ↻ Refresh
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Resources displayed</p>
            <p className="mt-2 text-3xl font-bold text-blue-950">
              {resources.length}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Awaiting approval</p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Current view</p>
            <p className="mt-2 text-xl font-bold capitalize text-slate-800">
              {filter}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {["pending", "approved", "rejected", "all"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
                filter === item
                  ? "bg-blue-950 text-white"
                  : "border bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item === "pending" ? "Pending Approvals" : item}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-slate-500">
            Loading submitted resources...
          </div>
        ) : resources.length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center shadow-sm">
            <div className="text-4xl">📚</div>
            <h3 className="mt-4 font-bold text-slate-800">
              No resources found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              There are currently no resources in this category.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {resources.map((resource) => (
              <article
                key={resource.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {resource.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {resource.resource_type}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      resource.status === "pending"
                        ? "bg-orange-100 text-orange-700"
                        : resource.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {resource.status}
                  </span>
                </div>

                {resource.description && (
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {resource.description}
                  </p>
                )}

                <div className="mt-5 grid gap-4 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-400">Course</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {resource.course_name} {resource.qualification_level}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Unit</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {resource.unit_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Contributor</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {resource.contributor_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Access type</p>
                    <p className="mt-1 font-medium capitalize text-slate-800">
                      {resource.access_type}
                    </p>
                  </div>

                  {resource.access_type === "paid" && (
                    <div>
                      <p className="text-xs text-slate-400">Price</p>
                      <p className="mt-1 font-medium text-slate-800">
                        KSh {Number(resource.price_kes).toLocaleString()}
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs text-slate-400">Submitted</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {new Date(resource.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {resource.original_file_name && (
                  <p className="mt-4 break-all text-xs text-slate-500">
                    File: {resource.original_file_name}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() => previewResource(resource)}
                    className="rounded-lg border border-blue-900 px-4 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-50"
                  >
                    View PDF
                  </button>

                  {resource.status === "pending" && (
                    <>
                      <button
                        disabled={processing === resource.id}
                        onClick={() => updateStatus(resource, "approved")}
                        className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {processing === resource.id ? "Processing..." : "Approve"}
                      </button>

                      <button
                        disabled={processing === resource.id}
                        onClick={() => updateStatus(resource, "rejected")}
                        className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
