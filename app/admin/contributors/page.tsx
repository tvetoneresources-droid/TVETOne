 
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Application = {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  area_of_specialization: string;
  experience: string | null;
  status: string;
  created_at: string;
};

export default function AdminContributorsPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");

  useEffect(() => {
    checkAdminAndLoad();
  }, []);

  async function checkAdminAndLoad() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      router.replace("/admin/login");
      return;
    }

    await loadApplications();
  }

  async function loadApplications() {
    setLoading(true);

    const { data, error } = await supabase
      .from("contributor_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setApplications(data || []);
    }

    setLoading(false);
  }

  async function reviewApplication(
    applicationId: string,
    decision: "approved" | "rejected"
  ) {
    const notes = window.prompt(
      decision === "approved"
        ? "Optional approval notes:"
        : "Please enter a reason for rejecting this application:"
    );

    if (notes === null) return;

    if (decision === "rejected" && !notes.trim()) {
      setError("Please provide a reason for rejection.");
      return;
    }

    setProcessingId(applicationId);
    setError("");
    setMessage("");

    const { error } = await supabase.rpc(
      "review_contributor_application",
      {
        application_id: applicationId,
        decision,
        notes: notes.trim() || null,
      }
    );

    setProcessingId("");

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      decision === "approved"
        ? "Applicant approved successfully. Contributor access has been granted."
        : "Application rejected successfully."
    );

    await loadApplications();
  }

  const pending = applications.filter(
    (app) => app.status === "pending"
  );

  const reviewed = applications.filter(
    (app) => app.status !== "pending"
  );

  if (loading) {
    return (
      <main className="p-8">
        Loading contributor applications...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-blue-950">
              Contributor Applications
            </h1>
            <p className="mt-2 text-slate-600">
              Review and manage people applying to earn through TVETOne.
            </p>
          </div>

          <button
            onClick={loadApplications}
            className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            Refresh Applications
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-slate-500">Total Applications</p>
            <p className="mt-2 text-3xl font-bold text-blue-950">
              {applications.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-slate-500">Awaiting Review</p>
            <p className="mt-2 text-3xl font-bold text-orange-500">
              {pending.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-slate-500">Reviewed</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {reviewed.length}
            </p>
          </div>
        </div>

        <h2 className="mb-5 text-xl font-bold text-blue-950">
          Applications Awaiting Review
        </h2>

        {pending.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
            No pending applications.
          </div>
        ) : (
          <div className="space-y-5">
            {pending.map((app) => (
              <div
                key={app.id}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-blue-950">
                      {app.full_name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Applied on{" "}
                      {new Date(app.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
                    Pending
                  </span>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">
                      Phone
                    </p>
                    <p>{app.phone}</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-500">
                      Specialization
                    </p>
                    <p>{app.area_of_specialization}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-slate-500">
                    Experience and Background
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700">
                    {app.experience || "Not provided"}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    disabled={processingId === app.id}
                    onClick={() =>
                      reviewApplication(app.id, "approved")
                    }
                    className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {processingId === app.id
                      ? "Processing..."
                      : "Approve Applicant"}
                  </button>

                  <button
                    disabled={processingId === app.id}
                    onClick={() =>
                      reviewApplication(app.id, "rejected")
                    }
                    className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject Application
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 className="mb-5 mt-12 text-xl font-bold text-blue-950">
          Previously Reviewed Applications
        </h2>

        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th className="p-4">Applicant</th>
                <th className="p-4">Specialization</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {reviewed.map((app) => (
                <tr key={app.id} className="border-b">
                  <td className="p-4 font-semibold">
                    {app.full_name}
                  </td>
                  <td className="p-4">
                    {app.area_of_specialization}
                  </td>
                  <td className="p-4">
                    {new Date(app.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <span
                      className={
                        app.status === "approved"
                          ? "font-semibold text-green-600"
                          : "font-semibold text-red-600"
                      }
                    >
                      {app.status}
                    </span>
                  </td>
                </tr>
              ))}
              {reviewed.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-5 text-center text-slate-500">
                    No reviewed applications yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
