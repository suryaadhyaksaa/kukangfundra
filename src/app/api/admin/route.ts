import { NextResponse, type NextRequest } from "next/server";
import { requireApiPermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import {
  createAdminClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import type { StorageBucketName } from "@/lib/supabase/storage";

const ALLOWED_BUCKETS: readonly StorageBucketName[] = [
  "public-assets",
  "merchandise-images",
  "transaction-proofs",
  "sponsorship-documents",
  "private-documents",
];

export async function GET(request: NextRequest) {
  const guard = await requireApiPermission("dashboard:view");
  if (!guard.ok) return guard.response;

  const bucket = request.nextUrl.searchParams.get(
    "bucket",
  ) as StorageBucketName | null;
  const path = request.nextUrl.searchParams.get("path");
  const visibility =
    request.nextUrl.searchParams.get("visibility") ?? "internal";

  if (
    !bucket ||
    !ALLOWED_BUCKETS.includes(bucket) ||
    !path ||
    path.includes("..")
  ) {
    return NextResponse.json(
      { error: "Parameter file tidak valid." },
      { status: 400 },
    );
  }

  const perms = guard.context.permissions;

  if (bucket === "transaction-proofs") {
    const allowed =
      hasPermission(perms, "payments:view") ||
      hasPermission(perms, "payments:verify") ||
      hasPermission(perms, "donations:view") ||
      hasPermission(perms, "orders:view");
    if (!allowed) {
      return NextResponse.json(
        { error: "Izin tidak mencukupi untuk bukti transaksi." },
        { status: 403 },
      );
    }
  }

  if (bucket === "sponsorship-documents") {
    const allowed =
      hasPermission(perms, "sponsors:view") ||
      hasPermission(perms, "documents:view_restricted");
    if (!allowed) {
      return NextResponse.json(
        { error: "Izin tidak mencukupi untuk dokumen sponsorship." },
        { status: 403 },
      );
    }
  }

  if (bucket === "private-documents") {
    if (
      visibility === "restricted" &&
      !hasPermission(perms, "documents:view_restricted")
    ) {
      return NextResponse.json(
        { error: "Dokumen bersifat restricted." },
        { status: 403 },
      );
    }
    if (
      !hasPermission(perms, "documents:view") &&
      !hasPermission(perms, "orders:view")
    ) {
      return NextResponse.json(
        { error: "Izin tidak mencukupi." },
        { status: 403 },
      );
    }
  }

  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Service role belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUrl(path, 90);
  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: "File tidak ditemukan." },
      { status: 404 },
    );
  }

  return NextResponse.redirect(data.signedUrl);
}
