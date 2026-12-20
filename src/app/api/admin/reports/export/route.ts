import ExcelJS from "exceljs";
import { NextResponse, type NextRequest } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { requireApiPermission } from "@/lib/auth/guards";
import { getFinancialReportData } from "@/services/admin-finance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function formatIdrPlain(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

function sanitizePdfText(input: string, maxLen = 60): string {
  // StandardFonts Helvetica mendukung karakter WinAnsi (Latin-1)
  const clean = input
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 3)}...` : clean;
}

export async function GET(request: NextRequest) {
  const guard = await requireApiPermission("reports:export");
  if (!guard.ok) return guard.response;

  const sp = request.nextUrl.searchParams;
  const format = sp.get("format") === "pdf" ? "pdf" : "xlsx";
  const from = sp.get("from") || undefined;
  const to = sp.get("to") || undefined;
  const programId = sp.get("programId") || undefined;
  const type = sp.get("type") || undefined;

  const report = await getFinancialReportData({ from, to, programId, type });
  const periodLabel = `${from ?? "Awal"} s.d. ${to ?? "Sekarang"}`;
  const stamp = new Date().toISOString().slice(0, 10);

  // =========================================================================
  // 1. EKSPOR EXCEL (.xlsx) — 3 Sheet (Ringkasan, Rincian Transaksi, Per Program)
  // =========================================================================
  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Kukang EV Team - Divisi Fundraising";
    wb.created = new Date();

    // Sheet 1: Ringkasan
    const summarySheet = wb.addWorksheet("Ringkasan");
    summarySheet.columns = [
      { header: "Indikator", key: "label", width: 34 },
      { header: "Nilai", key: "value", width: 28 },
    ];
    summarySheet.addRows([
      { label: "Instansi", value: "Divisi Fundraising - Kukang EV Team" },
      { label: "Periode Laporan", value: periodLabel },
      { label: "Diekspor Oleh", value: guard.context.profile.full_name },
      { label: "Tanggal Cetak", value: stamp },
      { label: "", value: "" },
      { label: "Total Pemasukan (Approved)", value: report.totals.totalIncome },
      { label: "Total Pengeluaran (Approved)", value: report.totals.totalExpense },
      { label: "Surplus / Defisit Periode", value: report.totals.netBalance },
      { label: "Jumlah Transaksi", value: report.totals.transactionCount },
    ]);
    summarySheet.getRow(1).font = { bold: true };
    for (const rowIdx of [7, 8, 9]) {
      summarySheet.getCell(`B${rowIdx}`).numFmt = '"Rp "#,##0';
    }

    // Sheet 2: Rincian Buku Kas
    const ledgerSheet = wb.addWorksheet("Rincian Transaksi");
    ledgerSheet.columns = [
      { header: "Tanggal", key: "date", width: 14 },
      { header: "Kode", key: "code", width: 18 },
      { header: "Tipe", key: "type", width: 14 },
      { header: "Kategori", key: "category", width: 22 },
      { header: "Program", key: "program", width: 28 },
      { header: "Akun Kas", key: "account", width: 22 },
      { header: "Deskripsi", key: "description", width: 42 },
      { header: "Nominal (Rp)", key: "amount", width: 18 },
    ];
    ledgerSheet.getRow(1).font = { bold: true };

    for (const r of report.rows) {
      ledgerSheet.addRow({
        date: r.transaction_date,
        code: r.transaction_code,
        type: r.transaction_type === "income" ? "Pemasukan" : "Pengeluaran",
        category: r.category,
        program: r.program_name,
        account: r.account_name,
        description: r.description,
        amount: r.transaction_type === "income" ? r.amount : -r.amount,
      });
    }
    ledgerSheet.getColumn("amount").numFmt = '"Rp "#,##0;-"Rp "#,##0';

    // Sheet 3: Rekap per Program
    const progSheet = wb.addWorksheet("Rekap Program");
    progSheet.columns = [
      { header: "Program", key: "program_name", width: 34 },
      { header: "Pemasukan (Rp)", key: "income", width: 20 },
      { header: "Pengeluaran (Rp)", key: "expense", width: 20 },
      { header: "Netto (Rp)", key: "net", width: 20 },
    ];
    progSheet.getRow(1).font = { bold: true };
    for (const p of report.byProgram) {
      progSheet.addRow(p);
    }
    progSheet.getColumn("income").numFmt = '"Rp "#,##0';
    progSheet.getColumn("expense").numFmt = '"Rp "#,##0';
    progSheet.getColumn("net").numFmt = '"Rp "#,##0;-"Rp "#,##0';

    const rawBuffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([new Uint8Array(rawBuffer)], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="laporan-keuangan-kukang-ev-${stamp}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  }

  // =========================================================================
  // 2. EKSPOR PDF (.pdf) — A4 Landscape Profesional dengan Pagination Otomatis
  // =========================================================================
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 841.89; // A4 Landscape
  const pageHeight = 595.28;
  const margin = 40;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const drawHeader = (isFirstPage: boolean) => {
    page.drawRectangle({
      x: 0,
      y: pageHeight - 64,
      width: pageWidth,
      height: 64,
      color: rgb(0.08, 0.08, 0.1),
    });
    page.drawText("KUKANG EV TEAM - LAPORAN KEUANGAN DIVISI FUNDRAISING", {
      x: margin,
      y: pageHeight - 32,
      size: 13,
      font: fontBold,
      color: rgb(0.87, 0.72, 0.35),
    });
    page.drawText(
      sanitizePdfText(
        `Periode: ${periodLabel}  |  Dicetak: ${stamp}  |  Oleh: ${guard.context.profile.full_name}`,
        110
      ),
      {
        x: margin,
        y: pageHeight - 50,
        size: 8.5,
        font: fontRegular,
        color: rgb(0.85, 0.85, 0.88),
      }
    );
    y = pageHeight - 86;

    if (isFirstPage) {
      const boxes = [
        { label: "TOTAL PEMASUKAN", val: formatIdrPlain(report.totals.totalIncome) },
        { label: "TOTAL PENGELUARAN", val: formatIdrPlain(report.totals.totalExpense) },
        { label: "SURPLUS / DEFISIT", val: formatIdrPlain(report.totals.netBalance) },
        { label: "JUMLAH TRANSAKSI", val: `${report.totals.transactionCount} entri` },
      ];
      const boxW = (pageWidth - margin * 2 - 24) / 4;
      boxes.forEach((b, idx) => {
        const bx = margin + idx * (boxW + 8);
        page.drawRectangle({
          x: bx,
          y: y - 42,
          width: boxW,
          height: 42,
          borderColor: rgb(0.75, 0.65, 0.35),
          borderWidth: 0.75,
          color: rgb(0.97, 0.97, 0.98),
        });
        page.drawText(b.label, {
          x: bx + 8,
          y: y - 15,
          size: 7.5,
          font: fontBold,
          color: rgb(0.4, 0.4, 0.45),
        });
        page.drawText(b.val, {
          x: bx + 8,
          y: y - 32,
          size: 11,
          font: fontBold,
          color: rgb(0.1, 0.1, 0.12),
        });
      });
      y -= 62;
    }

    // Header kolom tabel
    page.drawRectangle({
      x: margin,
      y: y - 18,
      width: pageWidth - margin * 2,
      height: 18,
      color: rgb(0.15, 0.15, 0.18),
    });
    const cols = [
      { label: "TANGGAL", x: margin + 6 },
      { label: "KODE", x: margin + 78 },
      { label: "TIPE", x: margin + 170 },
      { label: "KATEGORI", x: margin + 240 },
      { label: "PROGRAM", x: margin + 350 },
      { label: "DESKRIPSI", x: margin + 485 },
      { label: "NOMINAL", x: margin + 675 },
    ];
    for (const c of cols) {
      page.drawText(c.label, {
        x: c.x,
        y: y - 12,
        size: 7.5,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
    }
    y -= 28;
  };

  drawHeader(true);

  if (report.rows.length === 0) {
    page.drawText("Tidak ada transaksi berstatus approved pada filter periode ini.", {
      x: margin + 6,
      y,
      size: 9,
      font: fontRegular,
      color: rgb(0.4, 0.4, 0.4),
    });
  } else {
    for (const r of report.rows) {
      if (y < margin + 24) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        drawHeader(false);
      }

      const isInc = r.transaction_type === "income";
      page.drawText(sanitizePdfText(r.transaction_date, 12), {
        x: margin + 6,
        y,
        size: 8,
        font: fontRegular,
      });
      page.drawText(sanitizePdfText(r.transaction_code, 16), {
        x: margin + 78,
        y,
        size: 8,
        font: fontRegular,
      });
      page.drawText(isInc ? "Pemasukan" : "Pengeluaran", {
        x: margin + 170,
        y,
        size: 8,
        font: fontBold,
        color: isInc ? rgb(0.05, 0.45, 0.25) : rgb(0.68, 0.12, 0.12),
      });
      page.drawText(sanitizePdfText(r.category, 20), {
        x: margin + 240,
        y,
        size: 8,
        font: fontRegular,
      });
      page.drawText(sanitizePdfText(r.program_name, 24), {
        x: margin + 350,
        y,
        size: 8,
        font: fontRegular,
      });
      page.drawText(sanitizePdfText(r.description, 34), {
        x: margin + 485,
        y,
        size: 8,
        font: fontRegular,
      });
      page.drawText(`${isInc ? "+" : "-"}${formatIdrPlain(r.amount)}`, {
        x: margin + 675,
        y,
        size: 8,
        font: fontBold,
        color: isInc ? rgb(0.05, 0.45, 0.25) : rgb(0.68, 0.12, 0.12),
      });

      page.drawLine({
        start: { x: margin, y: y - 5 },
        end: { x: pageWidth - margin, y: y - 5 },
        thickness: 0.4,
        color: rgb(0.86, 0.86, 0.88),
      });
      y -= 16;
    }
  }

  const pdfBytes = await pdfDoc.save();
  const pdfBlob = new Blob([new Uint8Array(pdfBytes)], {
    type: "application/pdf",
  });

  return new NextResponse(pdfBlob, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="laporan-keuangan-kukang-ev-${stamp}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}