/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import getLogo from "@/shared/utils/getLogo";
import { renderGrantDetailReport } from "@/shared/utils/renderGrantDetailReport";
import { AdminGrantApplicationDetail } from "@/features/admin-pengajuan/types/pengajuan.type";
import puppeteer from "puppeteer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const detailData: AdminGrantApplicationDetail | undefined = body.detail;

    if (!detailData || !detailData.id) {
      return NextResponse.json(
        { success: false, message: "Data detail pengajuan hibah tidak valid." },
        { status: 400 },
      );
    }

    const logo = getLogo();

    const html = await renderGrantDetailReport(detailData, logo, {
      signedBy: body.signed_by,
      nip: body.nip,
    });

    const browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--allow-file-access-from-files",
      ],
    });

    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle0" as any,
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      landscape: false,
      printBackground: true,
      margin: {
        top: "12mm",
        bottom: "15mm",
        left: "12mm",
        right: "12mm",
      },
      displayHeaderFooter: true,
      headerTemplate: "<div></div>",
      footerTemplate: `
        <div style="font-size: 8px; text-align: right; width: 94%; font-family: Arial, sans-serif; color: #555;">
          Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span> | Lembar Verifikasi E-Hibah Bagian Kesra Setda Kab. Sumbawa
        </div>
      `,
    });

    await browser.close();

    const safeSubNumber = detailData.submission_number.replace(
      /[^a-zA-Z0-9-_]/g,
      "_",
    );
    const fileName = `Lembar_Verifikasi_Hibah_${safeSubNumber}.pdf`;

    return new Response(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=${fileName}`,
      },
    });
  } catch (error: any) {
    console.error("Gagal Generate PDF Detail Pengajuan Hibah:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}
