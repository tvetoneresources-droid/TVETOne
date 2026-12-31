
"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type User = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
};

type UsersResponse = {
  success: boolean;
  users?: User[];
  total?: number;
    pendingApplications?: number;
  error?: string;
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
const [pendingApplications, setPendingApplications] = useState<number | null>(null);
  const loadUsers = useCallback(async () => {
    setError("");
    setRefreshing(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch("/api/admin/users", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      const result: UsersResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Could not load registered users.");
      }

      setUsers(result.users || []);
      // Retrieve pending applications independently
const { data: applications, error: applicationsError } = await supabase
  .from("contributor_applications")
  .select("id, status");

if (applicationsError) {
  console.error("Contributor application count failed:", applicationsError.message);
  setPendingApplications(null);
} else {
  setPendingApplications(
    (applications || []).filter(
      (application) => application.status === "pending"
    ).length
  );
}
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const roles = useMemo(
    () => Array.from(new Set(users.map((user) => user.role))).sort(),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !searchTerm ||
        (user.full_name || "").toLowerCase().includes(searchTerm) ||
        (user.email || "").toLowerCase().includes(searchTerm) ||
        user.id.toLowerCase().includes(searchTerm);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const adminCount = users.filter(
    (user) => user.role === "admin"
  ).length;

  const contributorCount = users.filter(
    (user) => user.role === "contributor"
  ).length;

  const otherCount = users.length - adminCount - contributorCount;

  function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unavailable";
    }

    return parsedDate.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function roleLabel(role: string) {
    return role
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function roleStyle(role: string) {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-800";
      case "contributor":
        return "bg-orange-100 text-orange-800";
      case "learner":
      case "student":
        return "bg-blue-100 text-blue-800";
      case "unassigned":
        return "bg-slate-100 text-slate-600";
      default:
        return "bg-green-100 text-green-800";
    }
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage registered TVETOne accounts.
          </p>
        </div>

        <button
          onClick={() => void loadUsers()}
          disabled={refreshing}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-blue-950 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {refreshing ? "Refreshing..." : "↻ Refresh Users"}
        </button>
      </div>

      {/* Account summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Accounts
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-950">
            {users.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Administrators
          </p>
          <p className="mt-2 text-3xl font-bold text-purple-700">
            {adminCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Contributors
          </p>
          <p className="mt-2 text-3xl font-bold text-orange-600">
            {contributorCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Other Roles
          </p>
          <p className="mt-2 text-3xl font-bold text-green-700">
            {otherCount}
          </p>
        </div>
        <Link
  href="/admin/contributors"
  className="group rounded-xl border border-orange-200 bg-white p-5 shadow-sm transition hover:border-orange-400 hover:shadow-md"
>
  <div className="flex items-center justify-between">
    <p className="text-sm font-medium text-slate-500">
      Contributor Approvals
    </p>
    <span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-700">
      Review
    </span>
  </div>

  <p className="mt-2 text-3xl font-bold text-orange-600">
    {pendingApplications}
    {pendingApplications === null ? "—" : pendingApplications}
  </p>

  <p className="mt-2 text-xs font-medium text-slate-500 group-hover:text-orange-600">
    Applications awaiting review →
  </p>
</Link>
      </div>

      {/* User directory */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-bold text-blue-950">
            Registered Users
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Search accounts and filter by user role.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or account ID..."
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="all">All Roles</option>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {roleLabel(role)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading registered users...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="font-semibold text-red-600">{error}</p>
            <button
              onClick={() => void loadUsers()}
              className="mt-4 rounded-lg bg-blue-950 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-900"
            >
              Try Again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            {users.length === 0
              ? "No registered users were found."
              : "No users match your search or selected filter."}
          </div>
        ) : (
          <>
            <div className="border-b border-slate-100 px-5 py-3 text-sm text-slate-500">
              Showing <strong>{filteredUsers.length}</strong> of{" "}
              <strong>{users.length}</strong> accounts
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">
                      Date Registered
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Account ID
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {user.full_name || "Name not provided"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {user.email || "Email unavailable"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${roleStyle(user.role)}`}
                        >
                          {roleLabel(user.role)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(user.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          title={user.id}
                          className="font-mono text-xs text-slate-500"
                        >
                          {user.id.slice(0, 8)}...
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
