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

    // Server-only client. Never expose this key to browser code.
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
        "Could not verify your administrator profile: " + profileError.message,
        500
      );
    }

    if (!profile || profile.role !== "admin") {
      return fail(
        `Administrator access required. The profile role returned was: ${profile?.role || "No profile found"}`,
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
      .select("id, file_path, original_file_path, original_file_name, watermarked_at")
      .eq("id", resourceId)
      .single();

    if (resourceError || !resource) {
      return fail(
        "Could not find the resource. Confirm that the resource exists and the watermark database migration has been run.",
        404
      );
    }

    const currentFilePath = resource.file_path;
    const sourcePath = resource.original_file_path || resource.file_path;
    if (!sourcePath) {
      return fail("This resource does not have an uploaded PDF file.");
    }

    const fallbackFileName = sourcePath.split("/").pop() || `${resource.id}.pdf`;
    const originalFileName = (
      resource.original_file_name || fallbackFileName
    ).replace(/[\\/]/g, "_");
    const watermarkedPath = `${resource.id}/${originalFileName}`;

    // If a previous attempt already watermarked this resource, do not apply
    // another watermark. Finish cleanup and, where needed, restore the
    // contributor's original filename for the published copy.
    if (resource.watermarked_at) {
      if (!currentFilePath) {
        return fail("The watermarked resource does not have a file path.", 500);
      }

      if (currentFilePath !== watermarkedPath) {
        const { data: existingWatermarkedFile, error: existingFileError } =
          await adminClient.storage
            .from("Resources")
            .download(currentFilePath);

        if (existingFileError || !existingWatermarkedFile) {
          return fail(
            "Could not retrieve the existing watermarked PDF: " +
              (existingFileError?.message || "Storage returned no file."),
            500
          );
        }

        const existingBytes = new Uint8Array(
          await existingWatermarkedFile.arrayBuffer()
        );
        const { error: renameUploadError } = await adminClient.storage
          .from("Resources")
          .upload(watermarkedPath, existingBytes, {
            contentType: "application/pdf",
            upsert: true,
            cacheControl: "3600",
          });

        if (renameUploadError) {
          return fail(
            "Could not save the watermarked PDF under its original filename: " +
              renameUploadError.message,
            500
          );
        }

        const { error: renameRecordError } = await adminClient
          .from("resources")
          .update({ file_path: watermarkedPath })
          .eq("id", resource.id);

        if (renameRecordError) {
          return fail(
            "The PDF was copied under its original filename, but the resource record could not be updated: " +
              renameRecordError.message,
            500
          );
        }

        await adminClient.storage
          .from("Resources")
          .remove([currentFilePath]);
      }

      if (
        resource.original_file_path &&
        resource.original_file_path !== watermarkedPath
      ) {
        const { error: cleanupError } = await adminClient.storage
          .from("Resources")
          .remove([resource.original_file_path]);

        if (cleanupError) {
          return fail(
            "The watermarked PDF is ready, but the original file could not be deleted: " +
              cleanupError.message,
            500
          );
        }
      }

      if (resource.original_file_path) {
        const { error: clearOriginalError } = await adminClient
          .from("resources")
          .update({ original_file_path: null })
          .eq("id", resource.id);

        if (clearOriginalError) {
          return fail(
            "The original file was deleted, but its old path could not be cleared from the resource record: " +
              clearOriginalError.message,
            500
          );
        }
      }

      return NextResponse.json({
        success: true,
        message: "This resource is already watermarked. Original-file cleanup is complete.",
      });
    }

    // Keep the contributor's original filename in Storage; only the folder changes.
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

    // Store the published PDF under the contributor's original filename.
    // The original is retained temporarily until the database points to this copy.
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

    // First point the resource to the new watermarked file and temporarily
    // retain the old path so a failed cleanup can safely be retried.
    const { error: updateError } = await adminClient
      .from("resources")
      .update({
        original_file_path: sourcePath,
        file_path: watermarkedPath,
        watermarked_at: new Date().toISOString(),
      })
      .eq("id", resource.id);

    if (updateError) {
      if (watermarkedPath !== sourcePath) {
        await adminClient.storage.from("Resources").remove([watermarkedPath]);
      }
      return fail(
        "The watermarked PDF was created, but the resource record could not be updated: " +
          updateError.message,
        500
      );
    }

    // Delete the original only after the resource points to the watermarked PDF.
    if (sourcePath !== watermarkedPath) {
      const { error: deleteOriginalError } = await adminClient.storage
        .from("Resources")
        .remove([sourcePath]);

      if (deleteOriginalError) {
        return fail(
          "The watermarked PDF is ready, but the original file could not be deleted: " +
            deleteOriginalError.message,
          500
        );
      }
    }

    // Clear the temporary original path: only the watermarked PDF remains.
    const { error: clearOriginalError } = await adminClient
      .from("resources")
      .update({ original_file_path: null })
      .eq("id", resource.id);

    if (clearOriginalError) {
      return fail(
        "The watermarked PDF is ready and the original was deleted, but the old file path could not be cleared: " +
          clearOriginalError.message,
        500
      );
    }

    return NextResponse.json({
      success: true,
      message: "Watermark applied. The original file was deleted and the published PDF keeps its original filename.",
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "An unexpected PDF processing error occurred.";
    console.error("Watermark processing failed:", error);
    return fail("Could not watermark this PDF: " + message, 500);
  }
}
