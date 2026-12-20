import { NextResponse, type NextRequest } from "next/server";
import {
  createAdminClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getPublicStorageUrl } from "@/lib/supabase/storage";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const docId = request.nextUrl.searchParams.get("docId");
  const packageId = request.nextUrl.searchParams.get("packageId");
  const supabase = await createClient();

  if (docId && UUID_REGEX.test(docId)) {
    const { data: doc } = await supabase
      .from("documents")
      .select("id, bucket_name, file_path, visibility")
      .eq("id", docId)
      .eq("visibility", "public")
      .maybeSingle();

    if (!doc) {
      return NextResponse.json(
        { error: "Dokumen publik tidak ditemukan." },
        { status: 404 },
      );
    }

    if (
      doc.bucket_name === "public-assets" ||
      doc.bucket_name === "merchandise-images"
    ) {
      const publicUrl = getPublicStorageUrl(doc.bucket_name, doc.file_path);
      if (publicUrl) return NextResponse.redirect(publicUrl);
    }

    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        { error: "Layanan unduhan dokumen belum aktif." },
        { status: 503 },
      );
    }

    const admin = createAdminClient();
    const { data: signed, error } = await admin.storage
      .from(doc.bucket_name)
      .createSignedUrl(doc.file_path, 60);

    if (error || !signed?.signedUrl) {
      return NextResponse.json(
        { error: "Gagal menyiapkan tautan unduhan." },
        { status: 500 },
      );
    }
    return NextResponse.redirect(signed.signedUrl);
  }

  if (packageId && UUID_REGEX.test(packageId)) {
    const { data: pkg } = await supabase
      .from("sponsorship_packages")
      .select("id, proposal_path, is_active")
      .eq("id", packageId)
      .eq("is_active", true)
      .maybeSingle();

    if (!pkg || !pkg.proposal_path) {
      return NextResponse.json(
        { error: "Proposal paket tidak tersedia." },
        { status: 404 },
      );
    }

    if (
      pkg.proposal_path.startsWith("http://") ||
      pkg.proposal_path.startsWith("https://")
    ) {
      return NextResponse.redirect(pkg.proposal_path);
    }

    // Jika file proposal diunggah ke sponsorship-documents (private), buat signed URL 60 detik
    if (isServiceRoleConfigured()) {
      const admin = createAdminClient();
      const { data: signed } = await admin.storage
        .from("sponsorship-documents")
        .createSignedUrl(pkg.proposal_path, 60);
      if (signed?.signedUrl) return NextResponse.redirect(signed.signedUrl);
    }

    const fallbackPublic = getPublicStorageUrl(
      "public-assets",
      pkg.proposal_path,
    );
    if (fallbackPublic) return NextResponse.redirect(fallbackPublic);

    return NextResponse.json(
      { error: "File proposal tidak dapat diakses." },
      { status: 404 },
    );
  }

  return NextResponse.json(
    { error: "Parameter tidak valid." },
    { status: 400 },
  );
}
