
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Attachment = {
  id: string;
  title: string;
  summary: string | null;
  body: string | null;
  course: string | null;
  qualification_level: string | null;
  organization: string | null;
  location: string | null;
  deadline: string | null;
  external_url: string | null;
  published_at: string | null;
};

export default function IndustrialAttachmentPage() {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAttachments() {
      const { data, error } = await supabase
        .from("site_content")
        .select("*")
        .eq("content_type", "attachment")
        .eq("status", "published")
        .order("published_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setAttachments(data || []);
      }

      setLoading(false);
    }

    loadAttachments();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-blue-950 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 font-semibold text-orange-400">
            TVETOne Opportunities
          </p>

          <h1 className="mb-4 text-3xl font-bold md:text-4xl">
            Industrial Attachment Opportunities
          </h1>

          <p className="max-w-2xl text-blue-100">
            Discover industrial attachment opportunities from organizations
            and employers. Find opportunities that match your course and
            qualification level.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Available Opportunities
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore published industrial attachment listings.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            ← Back to Home
          </Link>
        </div>

        {loading && (
          <p className="py-10 text-center text-slate-600">
            Loading attachment opportunities...
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 p-4 text-red-700">
            Unable to load opportunities: {error}
          </p>
        )}

        {!loading && !error && attachments.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mb-3 text-4xl">🧰</div>
            <h3 className="text-lg font-bold text-slate-800">
              No opportunities available yet
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Please check again later for new industrial attachment
              opportunities.
            </p>
          </div>
        )}

        {!loading && !error && attachments.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {attachments.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4">
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                    Industrial Attachment
                  </span>
                </div>

                <h3 className="mb-2 text-xl font-bold text-blue-950">
                  {item.title}
                </h3>

                {item.organization && (
                  <p className="mb-3 font-semibold text-slate-700">
                    {item.organization}
                  </p>
                )}

                <div className="mb-4 space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
                  {item.course && (
                    <p>
                      <span className="font-semibold text-slate-700">
                        Course:
                      </span>{" "}
                      <span className="text-slate-600">{item.course}</span>
                    </p>
                  )}

                  {item.qualification_level && (
                    <p>
                      <span className="font-semibold text-slate-700">
                        Qualification Level:
                      </span>{" "}
                      <span className="text-slate-600">
                        {item.qualification_level}
                      </span>
                    </p>
                  )}

                  {item.location && (
                    <p>
                      <span className="font-semibold text-slate-700">
                        Location:
                      </span>{" "}
                      <span className="text-slate-600">{item.location}</span>
                    </p>
                  )}

                  {item.deadline && (
                    <p>
                      <span className="font-semibold text-slate-700">
                        Application Deadline:
                      </span>{" "}
                      <span className="text-slate-600">
                        {new Date(item.deadline).toLocaleDateString("en-KE", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    </p>
                  )}
                </div>

                {item.summary && (
                  <p className="mb-3 text-sm text-slate-600">
                    {item.summary}
                  </p>
                )}

                {item.body && (
                  <p className="mb-5 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {item.body}
                  </p>
                )}

                <div className="mt-auto pt-4">
                  {item.external_url ? (
                    <a
                      href={item.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-lg bg-orange-500 px-5 py-3 text-center font-semibold text-white hover:bg-orange-600"
                    >
                      Apply / More Information
                    </a>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Contact the organization for application details.
                    </p>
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
