import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!accessToken) {
      return fail("Your administrator session is missing. Please sign in again.", 401);
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const serviceRoleKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return fail(
        "Server configuration is incomplete. Check the Supabase URL, anon key and server-only service role key.",
        500
      );
    }

    // Validate the signed-in user with their access token.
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
      return fail("Your session is invalid or has expired. Please sign in again.", 401);
    }

    // This client is used only on the server. Never expose its key to browser code.
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

if (profileError) {
  console.error("Watermark profile lookup failed:", profileError);

  return fail(
    "Could not verify your administrator profile: " +
      profileError.message,
    500
  );
}

if (!profile || profile.role !== "admin") {
  return fail(
    `Administrator access required. The profile role returned was: ${
      profile?.role || "No profile found"
    }`,
    403
  );
}

    let body: { resourceId?: string };
    try {
      body = await request.json();
    } catch {
      return fail("The request body is not valid JSON.");
    }

    const resourceId = body.resourceId?.trim();
    if (!resourceId) {
      return fail("A resource ID is required.");
    }

    const { data: resource, error: resourceError } = await adminClient
      .from("resources")
      .select("id, file_path, original_file_path, watermarked_at")
      .eq("id", resourceId)
      .single();

    if (resourceError || !resource) {
      return fail(
        "Could not find the resource. Confirm that the database migration has been run.",
        404
      );
    }

    // Make approval retries safe: never watermark an already-watermarked PDF again.
    if (resource.watermarked_at && resource.original_file_path) {
      return NextResponse.json({
        success: true,
        message: "This resource already has a watermark.",
      });
    }

    const sourcePath = resource.original_file_path || resource.file_path;
    if (!sourcePath) {
      return fail("This resource does not have an uploaded PDF file.");
    }

    const { data: sourceFile, error: downloadError } = await adminClient.storage
      .from("Resources")
      .download(sourcePath);

    if (downloadError || !sourceFile) {
      return fail(
        "Could not download the original PDF: " +
          (downloadError?.message || "Storage returned no file."),
        500
      );
    }

    const sourceBytes = new Uint8Array(await sourceFile.arrayBuffer());
    const pdf = await PDFDocument.load(sourceBytes);
    const watermarkFont = await pdf.embedFont(StandardFonts.HelveticaBold);
    const watermarkText = "Downloaded from tvetone.com";

    for (const page of pdf.getPages()) {
      const { width, height } = page.getSize();
      const requestedSize = Math.min(30, Math.max(12, width * 0.045));
      const widthAtOnePoint = watermarkFont.widthOfTextAtSize(watermarkText, 1);
      const fontSize = Math.min(
        requestedSize,
        (width * 0.88) / widthAtOnePoint
      );
      const textWidth = watermarkFont.widthOfTextAtSize(watermarkText, fontSize);

      page.drawText(watermarkText, {
        x: (width - textWidth) / 2,
        y: (height - fontSize) / 2,
        size: fontSize,
        font: watermarkFont,
        color: rgb(0.93, 0.25, 0.55),
        opacity: 0.20,
        rotate: degrees(-28),
      });
    }

    const watermarkedBytes = await pdf.save();
    const watermarkedPath = `${resource.id}/watermarked.pdf`;

    const { error: uploadError } = await adminClient.storage
      .from("Resources")
      .upload(watermarkedPath, watermarkedBytes, {
        contentType: "application/pdf",
        upsert: true,
        cacheControl: "3600",
      });

    if (uploadError) {
      return fail("Could not save the watermarked PDF: " + uploadError.message, 500);
    }

    const { error: updateError } = await adminClient
      .from("resources")
      .update({
        original_file_path: sourcePath,
        file_path: watermarkedPath,
        watermarked_at: new Date().toISOString(),
      })
      .eq("id", resource.id);

    if (updateError) {
      await adminClient.storage.from("Resources").remove([watermarkedPath]);
      return fail(
        "The watermarked PDF was created, but the resource record could not be updated: " +
          updateError.message,
        500
      );
    }

    return NextResponse.json({
      success: true,
      message: "Watermark applied successfully.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected PDF processing error occurred.";
    return fail("Could not watermark this PDF: " + message, 500);
  }
}
