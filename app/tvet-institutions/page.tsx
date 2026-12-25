
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Institution = {
  id: string;
  institution_name: string;
  institution_type: string;
  county: string;
  town_location: string | null;
  physical_address: string | null;
  phone: string | null;
  email: string | null;
  website_url: string | null;
  logo_path: string | null;
};

export default function TVETInstitutionsPage() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCounty, setSelectedCounty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchInstitutions() {
      const { data, error } = await supabase
        .from("institutions")
        .select("*")
        .eq("is_verified", true)
        .eq("is_active", true)
        .order("institution_name");

      if (error) {
        setError(error.message);
      } else {
        setInstitutions((data || []) as Institution[]);
      }

      setLoading(false);
    }

    fetchInstitutions();
  }, []);

  const counties = useMemo(
    () => [...new Set(institutions.map((item) => item.county))].sort(),
    [institutions]
  );

  const filteredInstitutions = institutions.filter((institution) => {
    const matchesSearch =
      institution.institution_name.toLowerCase().includes(search.toLowerCase()) ||
      institution.county.toLowerCase().includes(search.toLowerCase()) ||
      (institution.town_location || "").toLowerCase().includes(search.toLowerCase());

    const matchesCounty =
      !selectedCounty || institution.county === selectedCounty;

    return matchesSearch && matchesCounty;
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-blue-950 px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 font-semibold uppercase tracking-widest text-orange-400">
            TVETOne Institution Directory
          </p>

          <h1 className="text-4xl font-bold md:text-5xl">
            Discover TVET Institutions in Kenya
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-200">
            Explore technical and vocational training institutions
            across Kenya and find an institution that matches your goals.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-blue-950">
            Find an Institution
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="text"
              placeholder="Search institution or town..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            />

            <select
              value={selectedCounty}
              onChange={(e) => setSelectedCounty(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            >
              <option value="">All Counties</option>
              {counties.map((county) => (
                <option key={county} value={county}>
                  {county}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-blue-950">
            TVET Institutions
          </h2>

          <span className="text-sm text-gray-500">
            {filteredInstitutions.length} institutions
          </span>
        </div>

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            Loading institutions...
          </p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-5 text-center text-red-600">
            Unable to load institutions: {error}
          </p>
        ) : filteredInstitutions.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center shadow-sm">
            <h3 className="text-xl font-bold text-blue-950">
              No institutions available yet
            </h3>
            <p className="mt-3 text-gray-500">
              Institution listings will appear here once they have
              been verified and published.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredInstitutions.map((institution) => (
              <article
                key={institution.id}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-36 items-center justify-center bg-blue-50 p-5">
                  {institution.logo_path ? (
                    <img
                      src={institution.logo_path}
                      alt={`${institution.institution_name} logo`}
                      className="max-h-24 max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-4xl font-bold text-blue-950">
                      {institution.institution_name.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                    {institution.institution_type}
                  </span>

                  <h3 className="mt-4 text-lg font-bold text-blue-950">
                    {institution.institution_name}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    {institution.town_location || institution.county},{" "}
                    {institution.county}
                  </p>

                  {institution.phone && (
                    <p className="mt-2 text-sm text-gray-600">
                      Phone: {institution.phone}
                    </p>
                  )}

                  {institution.email && (
                    <p className="mt-1 break-all text-sm text-gray-600">
                      Email: {institution.email}
                    </p>
                  )}

                  {institution.website_url && (
                    <a
                      href={institution.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-block w-full rounded-lg bg-blue-950 px-4 py-3 text-center font-semibold text-white hover:bg-blue-800"
                    >
                      Visit Website
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
