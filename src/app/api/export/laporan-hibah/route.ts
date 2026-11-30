/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import getLogo from "@/shared/utils/getLogo";
import { renderGrantReport } from "@/shared/utils/renderGrantExportReport";
import puppeteer from "puppeteer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const dataList = body.data || [];
    const filterParams = body.filter || null;
    const summaryParams = body.summary || null;

    const logo = getLogo();

    const html = await renderGrantReport(
      dataList,
      logo,
      filterParams,
      summaryParams,
      {
        adminName: body.admin_name,
        signedBy: body.signed_by,
        nip: body.nip,
      },
    );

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
      landscape: true,
      printBackground: true,
      margin: {
        top: "10mm",
        bottom: "15mm",
        left: "10mm",
        right: "10mm",
      },
      displayHeaderFooter: true,
      headerTemplate: "<div></div>",
      footerTemplate: `
        <div style="font-size: 8px; text-align: right; width: 95%; font-family: Arial, sans-serif; color: #555;">
          Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span> | Dokumen Resmi Bagian Kesra Setda Kab. Sumbawa
        </div>
      `,
    });

    await browser.close();

    const fileName = `Laporan_Pengajuan_Hibah_${new Date().getTime()}.pdf`;

    return new Response(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=${fileName}`,
      },
    });
  } catch (error: any) {
    console.error("Gagal Generate PDF Laporan Hibah:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}
