import { put } from "@vercel/blob";
import { handler, ok, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { makeCode } from "@/services/codes";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_BYTES = 4 * 1024 * 1024; // stays under the 4.5 MB function body limit

/**
 * Stores invoices and claim evidence in Vercel Blob (managed file storage).
 * Only the returned URL is saved in MongoDB. Requires BLOB_READ_WRITE_TOKEN.
 */
export const POST = handler(async (req) => {
  const user = await requireApiUser();
  if (!process.env.BLOB_READ_WRITE_TOKEN)
    throw new ApiError(501, "File uploads are not configured. Paste a link to the file instead.");
  const form = await req.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") throw new ApiError(400, "No file received.");
  if (!ALLOWED.includes(file.type)) throw new ApiError(415, "Only JPG, PNG, WEBP or PDF files are allowed.");
  if (file.size > MAX_BYTES) throw new ApiError(413, "Files must be 4 MB or smaller.");
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const blob = await put(`uploads/${user.id}/${makeCode("F", 12)}.${ext}`, file, {
    access: "public",
    contentType: file.type,
    addRandomSuffix: true,
  });
  return ok({ url: blob.url, name: file.name }, 201);
});
