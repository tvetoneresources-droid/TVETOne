
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type ReviewAction = "approved" | "rejected" | "revision_requested";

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
  admin_notes?: string | null;
  reviewed_at?: string | null;
  course_name?: string;
  qualification_level?: string;
  unit_name?: string;
  contributor_name?: string;
  is_active: boolean;
  original_file_path?: string | null;
watermarked_at?: string | null;
};

export default function ResourceApprovals() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState<string | null>(null);
 const [filter, setFilter] = useState("pending");
const [searchTerm, setSearchTerm] = useState("");
const [activityFilter, setActivityFilter] = useState("all");
const [editingResource, setEditingResource] = useState<Resource | null>(null);
const [savingEdit, setSavingEdit] = useState(false);

const [editForm, setEditForm] = useState({
  title: "",
  description: "",
  resource_type: "",
  access_type: "free",
  price_kes: 0,
});

  const loadResources = useCallback(async () => {
    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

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

    if (filter !== "all") {
      query = query.eq("status", filter);
    }

    const { data, error: fetchError } = await query;

    if (fetchError) {
      setError(fetchError.message);
      setResources([]);
      setLoading(false);
      return;
    }

    const rows = data || [];

    const courseIds = [
      ...new Set(rows.map((r) => r.course_id)),
    ];

    const unitIds = [
      ...new Set(rows.map((r) => r.unit_id).filter(Boolean)),
    ] as string[];

    const contributorIds = [
      ...new Set(rows.map((r) => r.created_by)),
    ];

    const [coursesResult, unitsResult, profilesResult] =
      await Promise.all([
        courseIds.length
          ? supabase
              .from("courses")
              .select("id,course_name,qualification_level")
              .in("id", courseIds)
          : Promise.resolve({ data: [], error: null }),

        unitIds.length
          ? supabase
              .from("units")
              .select("id,unit_name")
              .in("id", unitIds)
          : Promise.resolve({ data: [], error: null }),

        contributorIds.length
          ? supabase
              .from("profiles")
              .select("id,full_name")
              .in("id", contributorIds)
          : Promise.resolve({ data: [], error: null }),
      ]);

    if (
      coursesResult.error ||
      unitsResult.error ||
      profilesResult.error
    ) {
      setError(
        "Some course, unit or contributor details could not be loaded."
      );
    }

    const courses = coursesResult.data || [];
    const units = unitsResult.data || [];
    const profiles = profilesResult.data || [];

    const enriched = rows.map((resource) => {
      const course = courses.find(
        (c) => c.id === resource.course_id
      );

      const unit = units.find(
        (u) => u.id === resource.unit_id
      );

      const contributor = profiles.find(
        (p) => p.id === resource.created_by
      );

      return {
        ...resource,
        course_name: course?.course_name || "Unknown course",
        qualification_level: course?.qualification_level || "",
        unit_name: unit?.unit_name || "Not specified",
        contributor_name:
          contributor?.full_name || "Unnamed contributor",
      };
    });

    setResources(enriched);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  async function updateStatus(
    resource: Resource,
    action: ReviewAction
  ) {
    let comments: string | null = null;

    if (
      action === "rejected" ||
      action === "revision_requested"
    ) {
      const message =
        action === "rejected"
          ? "Explain why this resource is being rejected:"
          : "Explain the changes required from the contributor:";

      comments = window.prompt(message);

      if (comments === null) return;

      if (!comments.trim()) {
        window.alert("Please provide feedback before proceeding.");
        return;
      }
    } else {
      if (
        !window.confirm(
          `Are you sure you want to approve "${resource.title}"?`
        )
      ) {
        return;
      }
    }

    setProcessing(resource.id);

setProcessing(resource.id);

// Apply watermark before approving the resource.
if (action === "approved") {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session?.access_token) {
    setProcessing(null);
    window.alert("Your session has expired. Please sign in again.");
    return;
  }

  let watermarkResponse: Response;

  try {
    watermarkResponse = await fetch(
      "/api/admin/watermark-resource",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          resourceId: resource.id,
        }),
      }
    );
  } catch {
    setProcessing(null);
    window.alert("Could not connect to the PDF watermarking service.");
    return;
  }

  let watermarkResult: {
  error?: string;
  message?: string;
} | null = null;

const responseText = await watermarkResponse.text();

try {
  watermarkResult = JSON.parse(responseText);
} catch {
  // The server may have returned an HTML or plain-text error.
}

if (!watermarkResponse.ok) {
  setProcessing(null);

  const actualError =
    watermarkResult?.error ||
    watermarkResult?.message ||
    responseText ||
    `HTTP ${watermarkResponse.status}: ${watermarkResponse.statusText}`;

  window.alert(
    `Watermarking failed (HTTP ${watermarkResponse.status}): ${actualError}`
  );

  return;
}
}

    const { error: reviewError } = await supabase.rpc(
      "review_resource",
      {
        p_resource_id: resource.id,
        p_action: action,
        p_comments: comments,
      }
    );

    setProcessing(null);

    if (reviewError) {
      window.alert(
        "Could not complete the review: " + reviewError.message
      );
      return;
    }

    const messages = {
      approved: "Resource approved successfully.",
      rejected: "Resource rejected successfully.",
      revision_requested:
        "Revision request sent successfully.",
    };

    window.alert(messages[action]);

    await loadResources();
  }
async function saveResourceEdit() {
  if (!editingResource) return;

  if (!editForm.title.trim()) {
    window.alert("Resource title is required.");
    return;
  }

  if (
    editForm.access_type === "paid" &&
    editForm.price_kes <= 0
  ) {
    window.alert("Enter a valid price for a paid resource.");
    return;
  }

  setSavingEdit(true);

  const { error } = await supabase
    .from("resources")
    .update({
      title: editForm.title.trim(),
      description: editForm.description.trim(),
      resource_type: editForm.resource_type,
      access_type: editForm.access_type,
      price_kes:
        editForm.access_type === "paid"
          ? editForm.price_kes
          : 0,
    })
    .eq("id", editingResource.id);

  setSavingEdit(false);

  if (error) {
    window.alert("Could not update resource: " + error.message);
    return;
  }

  window.alert("Resource updated successfully.");
  setEditingResource(null);
  await loadResources();
}

  // OPEN EDIT FORM
  function handleEdit(resource: Resource) {
    setError("");

    setEditForm({
      title: resource.title,
      description: resource.description || "",
      resource_type: resource.resource_type,
      access_type: resource.access_type,
      price_kes: Number(resource.price_kes || 0),
    });

    setEditingResource(resource);
  }

  // ACTIVATE / DEACTIVATE
  async function handleToggleActive(resource: Resource) {
    if (resource.status !== "approved") return;

    const newStatus = !resource.is_active;

    const confirmed = window.confirm(
      newStatus
        ? `Activate "${resource.title}"?`
        : `Deactivate "${resource.title}"?`
    );

    if (!confirmed) return;

    setProcessing(resource.id);
    setError("");

    const { error } = await supabase
      .from("resources")
      .update({ is_active: newStatus })
      .eq("id", resource.id);

    setProcessing(null);

    if (error) {
      setError("Could not change availability: " + error.message);
      return;
    }

    setResources((current) =>
      current.map((item) =>
        item.id === resource.id
          ? { ...item, is_active: newStatus }
          : item
      )
    );

    window.alert(
      newStatus
        ? "Resource activated successfully."
        : "Resource deactivated successfully."
    );
  }

  // PERMANENT DELETE
  async function handleDelete(resource: Resource) {
    const confirmed = window.confirm(
      `Permanently delete "${resource.title}"?\n\nThis cannot be undone.`
    );

    if (!confirmed) return;

    setProcessing(resource.id);
    setError("");

    // Remove references from other resources.
    const { error: unlinkError } = await supabase
      .from("resources")
      .update({ related_past_paper_id: null })
      .eq("related_past_paper_id", resource.id);

    if (unlinkError) {
      setProcessing(null);
      setError(
        "Could not remove related resource links: " +
          unlinkError.message
      );
      return;
    }

    // Delete the resource database record.
    const { error: deleteError } = await supabase
      .from("resources")
      .delete()
      .eq("id", resource.id);

    if (deleteError) {
      setProcessing(null);
      setError("Deletion failed: " + deleteError.message);
      return;
    }

    // Delete its uploaded PDF.
   const pathsToDelete = Array.from(
  new Set(
    [resource.file_path, resource.original_file_path]
      .filter((path): path is string => Boolean(path))
  )
);

let storageError = null;

if (pathsToDelete.length > 0) {
  const result = await supabase.storage
    .from("Resources")
    .remove(pathsToDelete);

  storageError = result.error;
}

setResources((current) =>
  current.filter((item) => item.id !== resource.id)
);

setProcessing(null);

if (storageError) {
  window.alert(
    "Resource record deleted, but its files could not be removed: " +
      storageError.message
  );
} else {
  window.alert(
    "Resource and uploaded files permanently deleted."
  );
}
  }
  // VIEW PDF
  async function previewResource(resource: Resource) {
    if (!resource.file_path) {
      window.alert("No PDF file has been attached to this resource.");
      return;
    }

    const { data, error } = await supabase.storage
      .from("Resources")
      .createSignedUrl(resource.file_path, 300);

    if (error || !data?.signedUrl) {
      window.alert(
        "Could not open the PDF: " +
          (error?.message || "Unknown error")
      );
      return;
    }

    window.open(
      data.signedUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const pendingCount = resources.filter(
    (r) => r.status === "pending"
  ).length;

  const revisionCount = resources.filter(
    (r) => r.status === "revision_requested"
  ).length;
  const filteredResources = useMemo(() => {
  const search = searchTerm.trim().toLowerCase();

  return resources.filter((resource) => {
    const matchesSearch =
      !search ||
      resource.title?.toLowerCase().includes(search) ||
      resource.resource_type?.toLowerCase().includes(search) ||
      resource.course_name?.toLowerCase().includes(search) ||
      resource.qualification_level?.toLowerCase().includes(search) ||
      resource.unit_name?.toLowerCase().includes(search) ||
      resource.contributor_name?.toLowerCase().includes(search) ||
      resource.original_file_name?.toLowerCase().includes(search);

    const matchesActivity =
      activityFilter === "all" ||
      (activityFilter === "active" && resource.is_active === true) ||
      (activityFilter === "deactivated" && resource.is_active === false);

    return matchesSearch && matchesActivity;
  });
}, [resources, searchTerm, activityFilter]);

  const statusStyle: Record<string, string> = {
    pending: "bg-orange-100 text-orange-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    revision_requested: "bg-purple-100 text-purple-700",
    draft: "bg-slate-100 text-slate-700",
  };

  const statusLabel: Record<string, string> = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    revision_requested: "Revision Requested",
    draft: "Draft",
  };

  return (
  <div className="min-h-screen bg-slate-100">
    <main className="mx-auto max-w-7xl p-5 md:p-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
          <h2 className="text-2xl font-bold text-slate-900">
  Resource Management
</h2>
<p className="mt-1 text-sm text-slate-500">
  Search, review and manage learning resources submitted by contributors.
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
            <p className="text-sm text-slate-500">
              Resources displayed
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-950">
              {resources.length}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Awaiting approval
            </p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Revision requests displayed
            </p>
            <p className="mt-2 text-3xl font-bold text-purple-700">
              {revisionCount}
            </p>
          </div>
        </div>
<div className="mb-5 rounded-xl border bg-white p-4 shadow-sm">
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    Search Resources
  </label>

  <input
    type="text"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    placeholder="Search by title, course, unit, contributor or resource type..."
    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
  />
</div>

{filter === "approved" || filter === "all" ? (
  <div className="mb-5 flex flex-wrap items-center gap-2">
    <span className="text-sm font-semibold text-slate-600">
      Availability:
    </span>

    {["all", "active", "deactivated"].map((item) => (
      <button
        key={item}
        onClick={() => setActivityFilter(item)}
        className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
          activityFilter === item
            ? "bg-orange-500 text-white"
            : "border bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        {item === "all" ? "All" : item}
      </button>
    ))}
  </div>
) : null}
        <div className="mb-5 flex flex-wrap gap-2">
          {[
            "pending",
            "revision_requested",
            "approved",
            "rejected",
            "all",
          ].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                filter === item
                  ? "bg-blue-950 text-white"
                  : "border bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item === "pending"
                ? "Pending Approvals"
                : item === "revision_requested"
                ? "Revision Requested"
                : item === "all"
                ? "All Resources"
                : item.charAt(0).toUpperCase() + item.slice(1)}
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
        ) : filteredResources.length === 0 ? (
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
            {filteredResources.map((resource) => (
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
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyle[resource.status] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {statusLabel[resource.status] ||
                      resource.status}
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
                      {resource.course_name}{" "}
                      {resource.qualification_level}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Unit</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {resource.unit_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Contributor
                    </p>
                    <p className="mt-1 font-medium text-slate-800">
                      {resource.contributor_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Access type
                    </p>
                    <p className="mt-1 font-medium capitalize text-slate-800">
                      {resource.access_type}
                    </p>
                  </div>

                  {resource.access_type === "paid" && (
                    <div>
                      <p className="text-xs text-slate-400">
                        Price
                      </p>
                      <p className="mt-1 font-medium text-slate-800">
                        KSh{" "}
                        {Number(resource.price_kes).toLocaleString()}
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs text-slate-400">
                      Submitted
                    </p>
                    <p className="mt-1 font-medium text-slate-800">
                      {new Date(
                        resource.created_at
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  {resource.reviewed_at && (
                    <div>
                      <p className="text-xs text-slate-400">
                        Last reviewed
                      </p>
                      <p className="mt-1 font-medium text-slate-800">
                        {new Date(
                          resource.reviewed_at
                        ).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                {resource.original_file_name && (
                  <p className="mt-4 break-all text-xs text-slate-500">
                    File: {resource.original_file_name}
                  </p>
                )}

                {resource.admin_notes && (
                  <div className="mt-4 rounded-lg border border-purple-200 bg-purple-50 p-4">
                    <p className="text-sm font-semibold text-purple-900">
                      Administrator feedback
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-purple-800">
                      {resource.admin_notes}
                    </p>
                  </div>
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
                        onClick={() =>
                          updateStatus(resource, "approved")
                        }
                        className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {processing === resource.id
                          ? "Processing..."
                          : "Approve"}
                      </button>

                      <button
                        disabled={processing === resource.id}
                        onClick={() =>
                          updateStatus(
                            resource,
                            "revision_requested"
                          )
                        }
                        className="rounded-lg bg-purple-600 px-5 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                      >
                        Request Changes
                      </button>

                      <button
                        disabled={processing === resource.id}
                        onClick={() =>
                          updateStatus(resource, "rejected")
                        }
                        className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
                {resource.status === "approved" && (
  <>
    <button
      onClick={() => handleEdit(resource)}
      className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200"
    >
      Edit
    </button>

    <button
      onClick={() => handleToggleActive(resource)}
      disabled={processing === resource.id}
      className={`rounded-lg px-4 py-2 text-sm font-semibold ${
        resource.is_active
          ? "bg-orange-100 text-orange-800"
          : "bg-green-100 text-green-800"
      }`}
    >
      {resource.is_active ? "Deactivate" : "Activate"}
    </button>

    <button
      onClick={() => handleDelete(resource)}
      disabled={processing === resource.id}
      className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700"
    >
      Delete
    </button>
  </>
)}

{resource.status === "rejected" && (
  <button
    onClick={() => handleDelete(resource)}
    disabled={processing === resource.id}
    className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700"
  >
    Delete
  </button>
)}
              </article>
            ))}
          </div>
        )}
        {/* EDIT RESOURCE MODAL */}
{editingResource && (
  <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
    <div className="my-8 w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
      <h2 className="text-xl font-bold text-slate-900">
        Edit Resource
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Update the details of this learning resource.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">
            Resource Title
          </label>
          <input
            value={editForm.title}
            onChange={(e) =>
              setEditForm({ ...editForm, title: e.target.value })
            }
            className="w-full rounded-lg border p-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Description
          </label>
          <textarea
            value={editForm.description}
            onChange={(e) =>
              setEditForm({
                ...editForm,
                description: e.target.value,
              })
            }
            rows={4}
            className="w-full rounded-lg border p-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Resource Type
          </label>
          <input
            value={editForm.resource_type}
            onChange={(e) =>
              setEditForm({
                ...editForm,
                resource_type: e.target.value,
              })
            }
            className="w-full rounded-lg border p-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Access Type
          </label>
          <select
            value={editForm.access_type}
            onChange={(e) =>
              setEditForm({
                ...editForm,
                access_type: e.target.value,
                price_kes: e.target.value === "free"
                  ? 0
                  : editForm.price_kes,
              })
            }
            className="w-full rounded-lg border p-3 text-sm"
          >
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        {editForm.access_type === "paid" && (
          <div>
            <label className="mb-1 block text-sm font-medium">
              Price (KSh)
            </label>
            <input
              type="number"
              min="1"
              value={editForm.price_kes}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  price_kes: Number(e.target.value),
                })
              }
              className="w-full rounded-lg border p-3 text-sm"
            />
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={() => setEditingResource(null)}
          className="rounded-lg border px-4 py-2 text-sm font-semibold"
        >
          Cancel
        </button>

        <button
          onClick={saveResourceEdit}
          disabled={savingEdit}
          className="rounded-lg bg-blue-950 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {savingEdit ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  </div>
)}
      </main>
    </div>
  );
}
