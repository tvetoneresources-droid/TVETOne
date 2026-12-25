
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Scheme = {
  id: string;
  title: string;
  description: string | null;
  access_type: string;
  price_kes: number;
  courses: {
    course_name: string;
    qualification_level: string;
  } | null;
  units: {
    unit_name: string;
  } | null;
  assessment_bodies: {
    name: string;
  } | null;
  assessment_series: {
    series_name: string;
  } | null;
};

export default function MarkingSchemes() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSchemes() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("resources")
        .select(`
          id,
          title,
          description,
          access_type,
          price_kes,
          courses (
            course_name,
            qualification_level
          ),
          units (
            unit_name
          ),
          assessment_bodies (
            name
          ),
          assessment_series (
            series_name
          )
        `)
        .eq("resource_type", "Marking Schemes")
        .eq("status", "approved")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Marking schemes error:", error);
        setError("Unable to load marking schemes. Please try again.");
      } else {
        setSchemes((data || []) as unknown as Scheme[]);
      }

      setLoading(false);
    }

    fetchSchemes();
  }, []);

  async function buyScheme(scheme: Scheme) {
    if (scheme.access_type === "paid") {
      alert(
        `This marking scheme costs KSh ${Number(
          scheme.price_kes
        ).toLocaleString()}. Payment integration is coming soon.`
      );
      return;
    }

    const { data, error } = await supabase.functions.invoke(
      "get-resource-download",
      {
        body: {
          resourceId: scheme.id,
        },
      }
    );

    if (error) {
      alert("Unable to prepare the download. Please try again.");
      return;
    }

    if (data?.paymentRequired) {
      alert(
        `Payment of KSh ${data.price} is required before downloading.`
      );
      return;
    }

    if (data?.downloadUrl) {
      window.open(data.downloadUrl, "_blank");
    } else {
      alert(data?.error || "Unable to download this marking scheme.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="rounded-xl bg-orange-50 p-6">
          <h2 className="text-xl font-bold text-blue-950">
            Access Premium Marking Schemes
          </h2>

          <p className="mt-2 text-slate-600">
            Purchase individual marking schemes or subscribe to access
            a collection of premium learning resources.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-blue-950">
              Available Marking Schemes
            </h2>

            <p className="mt-2 text-slate-600">
              Browse available courses and assessment units.
            </p>
          </div>
        </div>

        {loading && (
          <p className="mt-8 text-slate-600">
            Loading marking schemes...
          </p>
        )}

        {error && (
          <p className="mt-8 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {!loading && !error && schemes.length === 0 && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center">
            <h3 className="text-lg font-bold text-blue-950">
              No marking schemes available yet
            </h3>

            <p className="mt-2 text-slate-600">
              Approved marking schemes will appear here once they
              have been published.
            </p>
          </div>
        )}

        {!loading && !error && schemes.length > 0 && (
          <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {schemes.map((scheme) => (
              <div
                key={scheme.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
                    {scheme.assessment_bodies?.name || "Assessment body"}
                  </span>

                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                    {scheme.access_type === "paid" ? "PREMIUM" : "FREE"}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold text-blue-950">
                  {scheme.courses?.course_name || scheme.title}
                </h3>

                <p className="mt-2 text-slate-600">
                  {scheme.units?.unit_name || "Unit not specified"}
                </p>

                <p className="mt-3 text-sm text-slate-500">
                  Qualification:{" "}
                  {scheme.courses?.qualification_level || "Not specified"}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Assessment Series:{" "}
                  {scheme.assessment_series?.series_name || "Not specified"}
                </p>

                <p className="mt-2 text-sm font-medium text-slate-700">
                  {scheme.title}
                </p>

                <div className="mt-6 flex items-center justify-between border-t pt-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      Individual price
                    </p>

                    <p className="text-2xl font-extrabold text-blue-950">
                      {scheme.access_type === "free"
                        ? "Free"
                        : `KSh ${Number(
                            scheme.price_kes
                          ).toLocaleString()}`}
                    </p>
                  </div>

                  <button
                    onClick={() => buyScheme(scheme)}
                    className="rounded-lg bg-orange-500 px-5 py-3 font-bold text-white hover:bg-orange-600"
                  >
                    {scheme.access_type === "free"
                      ? "Download"
                      : "Buy Scheme"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-14 rounded-2xl bg-blue-950 p-8 text-center text-white">
          <h2 className="text-3xl font-extrabold">
            Become a TVETOne Premium Member
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-blue-100">
            Get access to a collection of premium marking schemes and
            all revision resources through a subscription.
          </p>

          <button className="mt-7 rounded-lg bg-orange-500 px-8 py-3 font-bold hover:bg-orange-600">
            Explore Subscription Plans
          </button>
        </div>
      </section>
    </main>
  );
}
