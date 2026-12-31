import { connection, NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    // 1. Verify the administrator's session
    const authorization = request.headers.get("authorization");
    const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!accessToken) {
      return fail("Administrator session is missing. Please sign in again.", 401);
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const serviceRoleKey =
      process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return fail("Server configuration is incomplete.", 500);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(accessToken);

    if (authError || !user) {
      return fail("Your session is invalid or has expired.", 401);
    }

    // 2. Create a server-only administrator client
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // 3. Confirm that this user is an administrator
    const { data: adminProfile, error: adminError } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (adminError || adminProfile?.role !== "admin") {
      return fail("Administrator access required.", 403);
    }

    // 4. Retrieve all registered Supabase Auth users
    const authUsers = [];
    const perPage = 500;
    let page = 1;

    while (true) {
      const { data, error } = await adminClient.auth.admin.listUsers({
        page,
        perPage,
      });

      if (error) {
        console.error("Could not retrieve Auth users:", error.message);
        return fail("Could not retrieve registered users.", 500);
      }

      authUsers.push(...data.users);

      if (data.users.length < perPage) {
        break;
      }

      page++;
    }

    // 5. Retrieve profiles in batches
    const profiles = [];
    const profileBatchSize = 500;
    let start = 0;

    while (true) {
      const { data, error } = await adminClient
        .from("profiles")
        .select("id, full_name, role, created_at")
        .range(start, start + profileBatchSize - 1);

      if (error) {
        console.error("Could not retrieve profiles:", error.message);
        return fail("Could not retrieve user profiles.", 500);
      }

      profiles.push(...data);

      if (data.length < profileBatchSize) {
        break;
      }

      start += profileBatchSize;
    }

    // 6. Match Auth accounts with their profiles
    const profilesById = new Map(
      profiles.map((profile) => [profile.id, profile])
    );

    const users = authUsers.map((authUser) => {
      const profile = profilesById.get(authUser.id);

      return {
        id: authUser.id,
        full_name:
          profile?.full_name ||
          authUser.user_metadata?.full_name ||
          "",
        email: authUser.email || "",
        role: profile?.role || "unassigned",
        created_at: authUser.created_at,
      };
    });
// 7. Return the registered users to the Admin Portal
return NextResponse.json({
  success: true,
  users,
  total: users.length,
});
  } catch (error) {
    console.error("User Management API error:", error);

    return fail("An unexpected error occurred while retrieving users.", 500);
  }
}