
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Job = {
  id: string;
  job_title: string;
  job_description: string;
  responsibilities: string | null;
  qualifications: string | null;
  organization: string;
  county: string;
  town_location: string | null;
  physical_address: string | null;
  employer_website: string | null;
  employment_type: string;
  vacancies: number | null;
  application_method: string;
  application_url: string | null;
  application_email: string | null;
  application_instructions: string | null;
  application_deadline: string;
  is_featured: boolean;
  published_at: string | null;
};

export default function JobOpportunitiesPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [county, setCounty] = useState("All Counties");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    async function loadJobs() {
      const { data, error } = await supabase
        .from("job_opportunities")
        .select("*")
        .eq("status", "published")
        .gte("application_deadline", new Date().toISOString().slice(0, 10))
        .order("is_featured", { ascending: false })
        .order("published_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setJobs(data || []);
      }

      setLoading(false);
    }

    loadJobs();
  }, []);

  const counties = [
    "All Counties",
    ...Array.from(new Set(jobs.map((job) => job.county))).sort(),
  ];

  const filteredJobs = jobs.filter((job) => {
    const term = search.toLowerCase();

    const matchesSearch =
      job.job_title.toLowerCase().includes(term) ||
      job.organization.toLowerCase().includes(term) ||
      job.job_description.toLowerCase().includes(term) ||
      (job.town_location || "").toLowerCase().includes(term);

    const matchesCounty =
      county === "All Counties" || job.county === county;

    return matchesSearch && matchesCounty;
  });

  function formatDate(date: string) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-blue-950 px-5 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-extrabold">
            TVET<span className="text-orange-400">One</span>
          </Link>

          <Link
            href="/"
            className="rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
          >
            ← Back Home
          </Link>
        </div>
      </header>

      <section className="bg-blue-950 px-5 py-16 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className="font-semibold uppercase tracking-widest text-orange-400">
            Careers and Employment
          </p>

          <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
            Job Opportunities
          </h1>

          <p className="mt-5 leading-7 text-blue-100">
            Discover employment, internship, apprenticeship and career
            opportunities from organizations across Kenya.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search job title, organization or location..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <select
            value={county}
            onChange={(e) => setCounty(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3"
          >
            {counties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <p className="py-12 text-center text-slate-500">
            Loading job opportunities...
          </p>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-5 text-red-700">
            Unable to load jobs: {error}
          </p>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="text-5xl">💼</div>
            <h2 className="mt-4 text-xl font-bold text-blue-950">
              No job opportunities found
            </h2>
            <p className="mt-2 text-slate-500">
              Please check again later or try another search.
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {filteredJobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
                  {job.employment_type}
                </span>

                {job.is_featured && (
                  <span className="text-sm font-semibold text-orange-600">
                    ★ Featured
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-xl font-bold text-blue-950">
                {job.job_title}
              </h2>

              <p className="mt-1 font-medium text-slate-600">
                {job.organization}
              </p>

              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p>📍 {job.town_location ? `${job.town_location}, ` : ""}{job.county}</p>
                {job.vacancies && <p>👥 Vacancies: {job.vacancies}</p>}
                <p>📅 Deadline: {formatDate(job.application_deadline)}</p>
              </div>

              <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                {job.job_description}
              </p>

              <button
                onClick={() => setSelectedJob(job)}
                className="mt-6 w-full rounded-lg bg-blue-950 px-5 py-3 font-bold text-white hover:bg-blue-900"
              >
                View Details & Apply →
              </button>
            </article>
          ))}
        </div>

        {!loading && !error && filteredJobs.length > 0 && (
          <p className="mt-8 text-center text-sm text-slate-500">
            Showing {filteredJobs.length} job opportunit{filteredJobs.length === 1 ? "y" : "ies"}
          </p>
        )}
      </section>

      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-sm font-bold text-orange-600">
                  {selectedJob.employment_type}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-blue-950">
                  {selectedJob.job_title}
                </h2>
                <p className="mt-2 text-slate-600">
                  {selectedJob.organization}
                </p>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="my-6 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm md:grid-cols-2">
              <p>📍 {selectedJob.town_location ? `${selectedJob.town_location}, ` : ""}{selectedJob.county}</p>
              <p>💼 {selectedJob.employment_type}</p>
              <p>👥 Vacancies: {selectedJob.vacancies || "Not specified"}</p>
              <p>📅 Deadline: {formatDate(selectedJob.application_deadline)}</p>
            </div>

            <h3 className="font-bold text-blue-950">Job Description</h3>
            <p className="mt-2 whitespace-pre-line leading-7 text-slate-600">
              {selectedJob.job_description}
            </p>

            {selectedJob.responsibilities && (
              <>
                <h3 className="mt-6 font-bold text-blue-950">
                  Key Responsibilities
                </h3>
                <p className="mt-2 whitespace-pre-line leading-7 text-slate-600">
                  {selectedJob.responsibilities}
                </p>
              </>
            )}

            {selectedJob.qualifications && (
              <>
                <h3 className="mt-6 font-bold text-blue-950">
                  Qualifications and Skills
                </h3>
                <p className="mt-2 whitespace-pre-line leading-7 text-slate-600">
                  {selectedJob.qualifications}
                </p>
              </>
            )}

            {selectedJob.physical_address && (
              <p className="mt-5 text-sm text-slate-600">
                <strong>Physical Address:</strong> {selectedJob.physical_address}
              </p>
            )}

            {selectedJob.employer_website && (
              <p className="mt-2 text-sm">
                <a
                  href={selectedJob.employer_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 underline"
                >
                  Visit Employer Website
                </a>
              </p>
            )}

            <div className="mt-8 rounded-xl border border-orange-200 bg-orange-50 p-5">
              <h3 className="font-bold text-blue-950">
                How to Apply
              </h3>

              <p className="mt-2 text-sm text-slate-700">
                Application method: {selectedJob.application_method}
              </p>

              {selectedJob.application_instructions && (
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">
                  {selectedJob.application_instructions}
                </p>
              )}

              {selectedJob.application_method === "Online" &&
                selectedJob.application_url && (
                  <a
                    href={selectedJob.application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block rounded-lg bg-orange-600 px-6 py-3 font-bold text-white hover:bg-orange-700"
                  >
                    Apply Online →
                  </a>
                )}

              {selectedJob.application_method === "Email" &&
                selectedJob.application_email && (
                  <a
                    href={`mailto:${selectedJob.application_email}`}
                    className="mt-4 inline-block rounded-lg bg-orange-600 px-6 py-3 font-bold text-white hover:bg-orange-700"
                  >
                    Send Application Email →
                  </a>
                )}

              {selectedJob.application_method === "Physical" && (
                <p className="mt-3 font-semibold text-slate-800">
                  Submit your application using the physical instructions above.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="bg-blue-950 px-5 py-8 text-center text-sm text-blue-200">
        © TVETOne. All rights reserved.
      </footer>
    </main>
  );
}
   