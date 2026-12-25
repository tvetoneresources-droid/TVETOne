
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Resource = {
  id: string;
  title: string;
  description: string | null;
  resource_type: string;
  access_type: string;
  price_kes: number;
  status: string;
  is_active: boolean;
  created_at: string;
  original_file_name: string | null;
  courses: {
    course_name: string;
    qualification_level: string;
  }[];
  units: {
    unit_name: string;
  }[];
};
export default function ResourceManagement() {
  const router = useRouter();

  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    async function loadResources() {
      const { data: { user } } =
        await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

      if (profileError || profile?.role !== "admin") {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("resources")
        .select(`
          id,
          title,
          description,
          resource_type,
          access_type,
          price_kes,
          status,
          is_active,
          created_at,
          original_file_name,
          courses (
            course_name,
            qualification_level
          ),
          units (
            unit_name
          )
        `)
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setResources((data ?? []) as Resource[]);
      }

      setLoading(false);
    }

    loadResources();
  }, [router]);

  const filteredResources = resources.filter((resource) => {
   const matchesSearch =
  resource.title.toLowerCase().includes(search.toLowerCase()) ||
  resource.resource_type.toLowerCase().includes(search.toLowerCase()) ||
  (resource.courses?.some((course) =>
    (course.course_name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  ) ?? false);

    const matchesStatus =
      statusFilter === "all" ||
      resource.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pending = resources.filter(
    (r) => r.status === "pending"
  ).length;

  const approved = resources.filter(
    (r) => r.status === "approved" && r.is_active
  ).length;

  const rejected = resources.filter(
    (r) => r.status === "rejected"
  ).length;

  if (loading) {
    return <div className="p-10">Loading resources...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-5 md:p-8">

      <div className="mb-6">
        <Link
          href="/admin"
          className="text-sm text-blue-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-4">
          <h1 className="text-2xl font-bold text-slate-900">
            Resource Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage all learning materials submitted
            to TVETOne.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
          Unable to load resources: {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {[
          { label: "Total Resources", value: resources.length },
          { label: "Pending Approval", value: pending },
          { label: "Published", value: approved },
          { label: "Rejected", value: rejected },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">
              {item.label}
            </p>
            <p className="mt-3 text-3xl font-bold text-blue-950">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <div className="mb-5 rounded-xl bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">

          <input
            type="text"
            placeholder="Search by resource title, type or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-600"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="draft">Draft</option>
          </select>

        </div>
      </div>

      {/* Resource table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">

        <div className="flex items-center justify-between border-b p-5">
          <h2 className="font-bold text-slate-800">
            Learning Resources
          </h2>
          <span className="text-sm text-slate-500">
            {filteredResources.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-4">Resource</th>
                <th className="p-4">Course</th>
                <th className="p-4">Type</th>
                <th className="p-4">Access</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {filteredResources.map((resource) => (

                <tr key={resource.id} className="hover:bg-slate-50">

                  <td className="p-4">
                    <p className="font-semibold text-slate-800">
                      {resource.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {resource.units?.[0]?.unit_name || "No unit specified"}
                    </p>
                  </td>

                  <td className="p-4">
                    <p className="font-medium">
                      {resource.courses?.[0]?.course_name || "Unknown"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {resource.courses?.[0]?.qualification_level || ""}
                    </p>
                  </td>

                  <td className="p-4">
                    {resource.resource_type}
                  </td>

                  <td className="p-4 capitalize">
                    {resource.access_type}
                  </td>

                  <td className="p-4">
                    {resource.access_type === "free"
                      ? "Free"
                      : `KSh ${Number(resource.price_kes).toLocaleString()}`}
                  </td>

                  <td className="p-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      resource.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : resource.status === "pending"
                        ? "bg-orange-100 text-orange-700"
                        : resource.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      {resource.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-xs text-slate-500">
                    {new Date(resource.created_at).toLocaleDateString()}
                  </td>

                </tr>

              ))}

              {filteredResources.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-slate-500"
                  >
                    No resources found.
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
