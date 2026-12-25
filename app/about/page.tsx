
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type AboutContent = {
  id: string;
  title: string;
  summary: string | null;
  body: string | null;
  image_path: string | null;
};

export default function AboutPage() {
  const [content, setContent] = useState<AboutContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAboutContent() {
      const { data, error } = await supabase
        .from("site_content")
        .select("id, title, summary, body, image_path")
        .eq("content_type", "about")
        .eq("status", "published")
        .order("created_at", { ascending: true });

      if (error) {
        setError("We could not load our information at the moment.");
      } else {
        setContent(data || []);
      }

      setLoading(false);
    }

    loadAboutContent();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <section className="bg-blue-950 px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-orange-400">
            About TVETOne
          </p>

          <h1 className="mb-6 text-4xl font-bold md:text-5xl">
            Connecting Skills, Knowledge and Opportunities
          </h1>

          <p className="mx-auto max-w-2xl text-lg leading-8 text-blue-100">
            A digital platform supporting Technical and Vocational Education
            and Training through accessible learning resources, information
            and opportunities.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold text-blue-950">
            Who We Are
          </h2>

          <p className="leading-8 text-slate-600">
            TVETOne is a digital resource and information hub designed to
            bring together learners, trainers, institutions and other TVET
            stakeholders. Our aim is to make relevant educational resources
            and opportunities easier to discover and access.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl bg-white p-7 shadow-sm">
            <h3 className="mb-3 text-xl font-bold text-blue-950">
              Our Mission
            </h3>
            <p className="leading-7 text-slate-600">
              To improve access to quality TVET learning resources,
              information and opportunities through a reliable digital
              platform.
            </p>
          </div>

          <div className="rounded-xl bg-white p-7 shadow-sm">
            <h3 className="mb-3 text-xl font-bold text-blue-950">
              Our Vision
            </h3>
            <p className="leading-7 text-slate-600">
              To become a trusted digital hub connecting TVET learners,
              trainers and institutions with knowledge and opportunities.
            </p>
          </div>

          <div className="rounded-xl bg-white p-7 shadow-sm">
            <h3 className="mb-3 text-xl font-bold text-blue-950">
              Our Purpose
            </h3>
            <p className="leading-7 text-slate-600">
              To support skills development, knowledge sharing and access
              to opportunities across the TVET sector.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-10 text-center text-3xl font-bold text-blue-950">
            What You Can Find on TVETOne
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Learning Resources", "Access learning materials and educational resources."],
              ["Past Papers", "Find assessment papers to support revision and preparation."],
              ["Marking Schemes", "Access marking schemes for learning and assessment preparation."],
              ["TVET Institutions", "Explore TVET institutions across Kenya."],
              ["Industrial Attachment", "Discover industrial attachment opportunities."],
              ["Job Opportunities", "Explore employment and career opportunities."],
            ].map(([title, description]) => (
              <div key={title} className="rounded-xl border border-slate-200 p-6">
                <h3 className="mb-2 font-bold text-blue-950">{title}</h3>
                <p className="text-sm leading-6 text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold text-blue-950">
          More About TVETOne
        </h2>

        {loading ? (
          <p className="text-center text-slate-500">Loading information...</p>
        ) : error ? (
          <p className="text-center text-red-600">{error}</p>
        ) : content.length === 0 ? (
          <p className="text-center text-slate-500">
            More information about TVETOne will be published here soon.
          </p>
        ) : (
          <div className="space-y-8">
            {content.map((item) => (
              <article key={item.id} className="rounded-xl bg-white p-7 shadow-sm">
                <h3 className="mb-3 text-2xl font-bold text-blue-950">
                  {item.title}
                </h3>
                {item.summary && (
                  <p className="mb-4 font-medium text-slate-600">
                    {item.summary}
                  </p>
                )}
                {item.body && (
                  <div className="whitespace-pre-line leading-8 text-slate-600">
                    {item.body}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="bg-orange-500 px-6 py-14 text-center text-white">
        <h2 className="mb-4 text-3xl font-bold">
          Be Part of the TVET Community
        </h2>

        <p className="mx-auto mb-7 max-w-2xl leading-7">
          Explore learning resources, discover opportunities and contribute
          to knowledge sharing across the TVET sector.
        </p>

        <Link
          href="/learning-resources"
          className="inline-block rounded-lg bg-white px-7 py-3 font-bold text-blue-950 hover:bg-slate-100"
        >
          Explore Learning Resources
        </Link>
      </section>

      <footer className="bg-blue-950 px-6 py-8 text-center text-sm text-blue-200">
        © TVETOne. All rights reserved.
      </footer>
    </main>
  );
}
