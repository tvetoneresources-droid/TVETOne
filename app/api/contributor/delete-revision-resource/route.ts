import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) return fail("Your contributor session is missing. Please sign in again.", 401);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !anon || !secret) return fail("Server configuration is incomplete.", 500);

    const authClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: { user }, error: authError } = await authClient.auth.getUser(token);
    if (authError || !user) return fail("Your session is invalid or expired.", 401);

    const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: profile, error: profileError } = await admin.from("profiles").select("role").eq("id", user.id).single();
    if (profileError || profile?.role !== "contributor") return fail("Only the resource owner can delete a revision-requested submission.", 403);

    let body: { resourceId?: string };
    try { body = await request.json(); } catch { return fail("Request body must be valid JSON."); }
    const resourceId = body.resourceId?.trim();
    if (!resourceId) return fail("A resource ID is required.");

    const { data: resource, error: resourceError } = await admin.from("resources")
      .select("id,created_by,status,file_path,original_file_path,related_past_paper_id")
      .eq("id", resourceId).single();
    if (resourceError || !resource) return fail("Resource not found.", 404);
    if (resource.created_by !== user.id || resource.status !== "revision_requested") {
      return fail("You can only delete your own resource while it is awaiting revision.", 403);
    }

    const { data: dependents, error: dependentError } = await admin.from("resources")
      .select("id").eq("related_past_paper_id", resource.id).limit(1);
    if (dependentError) return fail("Could not check linked resources: " + dependentError.message, 500);
    if (dependents && dependents.length > 0) {
      return fail("This past paper is linked to another resource, such as a marking scheme. Please contact TVETOne Support to remove it safely.", 409);
    }

    const { error: deleteError } = await admin.from("resources").delete().eq("id", resource.id).eq("created_by", user.id);
    if (deleteError) return fail("Could not delete the resource record: " + deleteError.message, 500);

    const paths = Array.from(new Set([resource.file_path, resource.original_file_path].filter((p): p is string => Boolean(p))));
    let storageWarning: string | null = null;
    if (paths.length) {
      const { error: storageError } = await admin.storage.from("Resources").remove(paths);
      if (storageError) storageWarning = storageError.message;
    }

    return NextResponse.json({ success: true, storageWarning });
  } catch (error) {
    console.error("Contributor resource deletion failed:", error);
    return fail(error instanceof Error ? error.message : "Unexpected server error.", 500);
  }
}
