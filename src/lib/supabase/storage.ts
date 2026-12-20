import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export type StorageBucketName =
  | "public-assets"
  | "merchandise-images"
  | "transaction-proofs"
  | "sponsorship-documents"
  | "private-documents";

const PROOF_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const BRIEF_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
};

export function getPublicStorageUrl(
  bucket: "public-assets" | "merchandise-images",
  path: string | null | undefined,
): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  if (!base) return null;

  const cleanPath = path.replace(/^\/+/, "");
  return `${base}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

export async function uploadPrivateFile(opts: {
  file: File;
  bucket: "transaction-proofs" | "private-documents";
  folder: string;
  kind: "proof" | "brief";
}): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const { file, bucket, folder, kind } = opts;
  const maxBytes = kind === "proof" ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
  const allowed = kind === "proof" ? PROOF_MIME_TYPES : BRIEF_MIME_TYPES;

  if (file.size <= 0)
    return { ok: false, error: "File kosong atau gagal dibaca." };
  if (file.size > maxBytes) {
    return {
      ok: false,
      error: `Ukuran file maksimal ${kind === "proof" ? 5 : 10} MB.`,
    };
  }
  if (!allowed.has(file.type)) {
    return {
      ok: false,
      error:
        kind === "proof"
          ? "Format bukti harus JPG, PNG, WebP, atau PDF."
          : "Format brief harus PDF, DOCX, XLSX, JPG, PNG, atau WebP.",
    };
  }

  const ext = MIME_TO_EXT[file.type] ?? "bin";
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "");
  const objectPath = `${safeFolder}/${Date.now()}-${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const admin = createAdminClient();
  const { error } = await admin.storage
    .from(bucket)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { ok: false, error: "Gagal mengunggah file ke penyimpanan server." };
  }

  return { ok: true, path: objectPath };
}

/** Upload file khusus Server Action Admin (sudah lolos requireActionPermission) */
export async function uploadAdminFile(opts: {
  file: File;
  bucket: StorageBucketName;
  folder: string;
  imagesOnly?: boolean;
  maxMb?: number;
}): Promise<
  | { ok: true; path: string; mimeType: string; sizeBytes: number }
  | { ok: false; error: string }
> {
  const { file, bucket, folder, imagesOnly = false, maxMb = 10 } = opts;
  const allowed = imagesOnly ? IMAGE_MIME_TYPES : BRIEF_MIME_TYPES;

  if (file.size <= 0)
    return { ok: false, error: "File kosong atau tidak terbaca." };
  if (file.size > maxMb * 1024 * 1024) {
    return { ok: false, error: `Ukuran file maksimal ${maxMb} MB.` };
  }
  if (!allowed.has(file.type)) {
    return {
      ok: false,
      error: imagesOnly
        ? "Format gambar harus JPG, PNG, atau WebP."
        : "Format dokumen harus PDF, DOCX, XLSX, JPG, PNG, atau WebP.",
    };
  }

  const ext = MIME_TO_EXT[file.type] ?? "bin";
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "");
  const objectPath = `${safeFolder}/${Date.now()}-${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const admin = createAdminClient();
  const { error } = await admin.storage
    .from(bucket)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { ok: false, error: `Gagal mengunggah file: ${error.message}` };
  }

  return {
    ok: true,
    path: objectPath,
    mimeType: file.type,
    sizeBytes: file.size,
  };
}
