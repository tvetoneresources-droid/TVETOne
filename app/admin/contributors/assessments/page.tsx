
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type AssessmentBody = {
  id: string;
  name: string;
  is_active: boolean;
};

type AssessmentSeries = {
  id: string;
  assessment_body_id: string;
  series_name: string;
  is_active: boolean;
};

export default function AssessmentManagement() {
  const router = useRouter();

  const [bodies, setBodies] = useState<AssessmentBody[]>([]);
  const [series, setSeries] = useState<AssessmentSeries[]>([]);
  const [newBody, setNewBody] = useState("");
  const [newSeries, setNewSeries] = useState("");
  const [selectedBody, setSelectedBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    checkAdmin();
  }, []);

  async function checkAdmin() {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      router.replace("/admin/login");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      router.replace("/admin/login");
      return;
    }

    await loadCatalogue();
  }

  async function loadCatalogue() {
    setLoading(true);
    setMessage("");

    const [bodyResult, seriesResult] = await Promise.all([
      supabase
        .from("assessment_bodies")
        .select("id, name, is_active")
        .order("name"),
      supabase
        .from("assessment_series")
        .select("id, assessment_body_id, series_name, is_active")
        .order("series_name"),
    ]);

    if (bodyResult.error || seriesResult.error) {
      setMessage(
        bodyResult.error?.message ||
        seriesResult.error?.message ||
        "Could not load the assessment catalogue."
      );
    } else {
      setBodies(bodyResult.data || []);
      setSeries(seriesResult.data || []);
    }

    setLoading(false);
  }

  async function addBody(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!newBody.trim()) return;

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("assessment_bodies")
      .insert({ name: newBody.trim() });

    if (error) {
      setMessage(error.message);
    } else {
      setNewBody("");
      setMessage("Assessment body added successfully.");
      await loadCatalogue();
    }

    setSaving(false);
  }

  async function addSeries(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedBody || !newSeries.trim()) {
      setMessage("Select an assessment body and enter a series name.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("assessment_series")
      .insert({
        assessment_body_id: selectedBody,
        series_name: newSeries.trim(),
      });

    if (error) {
      setMessage(error.message);
    } else {
      setNewSeries("");
      setMessage("Assessment series added successfully.");
      await loadCatalogue();
    }

    setSaving(false);
  }

  async function toggleBody(body: AssessmentBody) {
    setMessage("");

    const { error } = await supabase
      .from("assessment_bodies")
      .update({ is_active: !body.is_active })
      .eq("id", body.id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadCatalogue();
    }
  }

  async function toggleSeries(item: AssessmentSeries) {
    setMessage("");

    const { error } = await supabase
      .from("assessment_series")
      .update({ is_active: !item.is_active })
      .eq("id", item.id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadCatalogue();
    }
  }

  function bodyName(bodyId: string) {
    return bodies.find((body) => body.id === bodyId)?.name || "Unknown";
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <button
            onClick={() => router.push("/admin")}
            className="mb-4 text-sm font-medium text-blue-900 hover:underline"
          >
            ← Back to Dashboard
          </button>

          <h1 className="text-3xl font-bold text-blue-950">
            Assessment Management
          </h1>

          <p className="mt-2 text-slate-600">
            Manage assessment bodies and their assessment series.
          </p>
        </div>

        {message && (
          <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
            {message}
          </div>
        )}

        <div className="mb-8 grid gap-6 md:grid-cols-2">

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-blue-950">
              Add Assessment Body
            </h2>

            <form onSubmit={addBody} className="space-y-4">
              <input
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="e.g. CDACC"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-700"
                required
              />

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
              >
                Add Assessment Body
              </button>
            </form>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-blue-950">
              Add Assessment Series
            </h2>

            <form onSubmit={addSeries} className="space-y-4">
              <select
                value={selectedBody}
                onChange={(e) => setSelectedBody(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3"
                required
              >
                <option value="">Select assessment body</option>
                {bodies.filter((body) => body.is_active).map((body) => (
                  <option key={body.id} value={body.id}>
                    {body.name}
                  </option>
                ))}
              </select>

              <input
                value={newSeries}
                onChange={(e) => setNewSeries(e.target.value)}
                placeholder="e.g. March / April"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-700"
                required
              />

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                Add Assessment Series
              </button>
            </form>
          </section>

        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-600">
            Loading assessment catalogue...
          </p>
        ) : (
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold text-blue-950">
              Assessment Catalogue
            </h2>

            {bodies.length === 0 ? (
              <p className="text-slate-500">
                No assessment bodies have been added yet.
              </p>
            ) : (
              <div className="space-y-6">
                {bodies.map((body) => (
                  <div
                    key={body.id}
                    className="rounded-lg border border-slate-200 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-blue-950">
                          {body.name}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {series.filter(
                            (item) => item.assessment_body_id === body.id
                          ).length}{" "}
                          assessment series
                        </p>
                      </div>

                      <button
                        onClick={() => toggleBody(body)}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                          body.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {body.is_active ? "Active — Deactivate" : "Inactive — Activate"}
                      </button>
                    </div>

                    <div className="mt-4 space-y-2">
                      {series
                        .filter((item) => item.assessment_body_id === body.id)
                        .map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                          >
                            <div>
                              <span className="font-medium text-slate-800">
                                {item.series_name}
                              </span>
                              <span className="ml-3 text-xs text-slate-500">
                                {item.is_active ? "Active" : "Inactive"}
                              </span>
                            </div>

                            <button
                              onClick={() => toggleSeries(item)}
                              className="text-sm font-semibold text-blue-800 hover:underline"
                            >
                              {item.is_active ? "Deactivate" : "Activate"}
                            </button>
                          </div>
                        ))}

                      {series.filter(
                        (item) => item.assessment_body_id === body.id
                      ).length === 0 && (
                        <p className="text-sm text-slate-500">
                          No series added under this assessment body yet.
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

      </div>
    </main>
  );
}
