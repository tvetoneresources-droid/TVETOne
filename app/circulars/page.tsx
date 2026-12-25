
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Circular = {
  id: string;
  title: string;
  summary: string | null;
  body: string | null;
  attachment_path: string | null;
  published_at: string | null;
  created_at: string;
};

export default function CircularsPage() {
  const [circulars, setCirculars] = useState<Circular[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCirculars();
  }, []);

  async function fetchCirculars() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("site_content")
      .select(
        "id, title, summary, body, attachment_path, published_at, created_at"
      )
      .eq("content_type", "circular")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error) {
      setError("Unable to load circulars. Please try again later.");
      console.error(error);
    } else {
      setCirculars(data || []);
    }

    setLoading(false);
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-[#102B4E] px-6 py-16 text-center text-white">
        <h1 className="text-3xl font-bold md:text-4xl">
          TVET Circulars
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-gray-200">
          Stay informed with the latest official circulars,
          announcements and important notices affecting the
          Technical and Vocational Education and Training sector.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#102B4E]">
            Latest Circulars and Notices
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Browse published notices and access their attached documents.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-600">
            Loading circulars...
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-700">
            {error}
            <button
              onClick={fetchCirculars}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        ) : circulars.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <h3 className="text-lg font-semibold text-gray-800">
              No circulars available
            </h3>

            <p className="mt-2 text-gray-600">
              New circulars and announcements will appear here
              once they are published.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {circulars.map((circular) => (
              <article
                key={circular.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#102B4E]">
                      {circular.title}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Published:{" "}
                      {formatDate(
                        circular.published_at || circular.created_at
                      )}
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Official Notice
                  </span>
                </div>

                {circular.summary && (
                  <p className="mt-4 font-medium text-gray-700">
                    {circular.summary}
                  </p>
                )}

                {circular.body && (
                  <div className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                    {circular.body}
                  </div>
                )}

                {circular.attachment_path && (
                  <div className="mt-6 border-t border-gray-100 pt-4">
                    <a
                      href={circular.attachment_path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                    >
                      <span>View / Download Circular (PDF)</span>
                      <span>↗</span>
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
