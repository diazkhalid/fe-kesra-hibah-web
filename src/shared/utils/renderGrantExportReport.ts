/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from "fs";
import path from "path";
import {
  GrantReportItem,
  GrantReportParams,
  GrantReportSummary,
} from "@/features/admin-laporan/types/laporan.type";

const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeHtml(str?: string | number | null): string {
  if (str === null || str === undefined || str === "") return "-";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatDateDeterministic(isoDate?: string | null): string {
  if (!isoDate) return "-";
  const datePart = isoDate.split("T")[0];
  const parts = datePart.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, monthStr, dayStr] = parts;
  const monthLabel = MONTHS_ID[Number(monthStr) - 1];
  return monthLabel ? `${dayStr} ${monthLabel} ${year}` : isoDate;
}

function getStatusInfo(status?: string | null): {
  label: string;
  cssClass: string;
} {
  switch (status) {
    case "menunggu_verifikasi":
      return { label: "Menunggu Verifikasi", cssClass: "status-waiting" };
    case "terverifikasi":
      return { label: "Terverifikasi", cssClass: "status-verified" };
    case "ditolak":
      return { label: "Ditolak", cssClass: "status-rejected" };
    default:
      return { label: status || "-", cssClass: "status-default" };
  }
}

function generateFilterTableSummary(filter?: GrantReportParams | null): string {
  if (!filter) {
    return '<span style="color: #64748b; font-style: italic;">Semua Data (Tanpa Kriteria Filter Khusus)</span>';
  }

  const items: { label: string; value: string }[] = [];

  if (filter.fiscal_year) {
    items.push({
      label: "Tahun Anggaran",
      value: `Tahun ${escapeHtml(filter.fiscal_year)}`,
    });
  }

  if (filter.status) {
    items.push({
      label: "Status Pengajuan",
      value: escapeHtml(getStatusInfo(filter.status).label),
    });
  }

  if (filter.period_start || filter.period_end) {
    const startText = filter.period_start
      ? formatDateDeterministic(filter.period_start)
      : "Awal";
    const endText = filter.period_end
      ? formatDateDeterministic(filter.period_end)
      : "Sekarang";
    items.push({
      label: "Periode Tanggal",
      value: `${startText} s.d. ${endText}`,
    });
  }

  if (filter.organization_name && filter.organization_name.trim() !== "") {
    items.push({
      label: "Nama Organisasi",
      value: escapeHtml(filter.organization_name.trim()),
    });
  }

  if (filter.submission_number && filter.submission_number.trim() !== "") {
    items.push({
      label: "Nomor Pengajuan",
      value: escapeHtml(filter.submission_number.trim()),
    });
  }

  if (items.length === 0) {
    return '<span style="color: #64748b; font-style: italic;">Semua Data (Tanpa Kriteria Filter Khusus)</span>';
  }

  let tableHtml = '<table class="filter-subtable"><tr>';

  items.forEach((item, index) => {
    tableHtml += `
      <td width="18%" style="font-weight: bold; color: #475569;">• ${item.label}</td>
      <td width="32%" style="color: #0f172a;">: ${item.value}</td>
    `;

    if ((index + 1) % 2 === 0 && index < items.length - 1) {
      tableHtml += "</tr><tr>";
    }
  });

  tableHtml += "</tr></table>";
  return tableHtml;
}

export async function renderGrantReport(
  dataList: GrantReportItem[],
  logoBase64: string,
  filterParams?: GrantReportParams | null,
  summaryParams?: GrantReportSummary | null,
  metaInfo?: { adminName?: string; signedBy?: string; nip?: string },
) {
  const summary: GrantReportSummary = summaryParams ?? {
    total_pending_verification: dataList.filter(
      (r) => r.status === "menunggu_verifikasi",
    ).length,
    total_verified: dataList.filter((r) => r.status === "terverifikasi").length,
    total_rejected: dataList.filter((r) => r.status === "ditolak").length,
    total_approved_amount: dataList
      .filter((r) => r.status === "terverifikasi")
      .reduce((acc, cur) => acc + (cur.requested_amount || 0), 0),
  };

  const rowsDetail =
    dataList.length > 0
      ? dataList
          .map((item, index) => {
            const statusInfo = getStatusInfo(item.status);
            return `
              <tr>
                <td class="center bold" style="color: #475569;">${index + 1}</td>
                <td class="mono bold" style="color: #132952; white-space: nowrap;">
                  ${escapeHtml(item.submission_number)}
                </td>
                <td>
                  <strong>${escapeHtml(item.organization_name)}</strong>
                </td>
                <td>${escapeHtml(item.applicant_name)}</td>
                <td class="center" style="white-space: nowrap;">
                  <span class="status-pill ${statusInfo.cssClass}">
                    ${escapeHtml(statusInfo.label)}
                  </span>
                </td>
                <td class="center" style="white-space: nowrap;">
                  ${formatDateDeterministic(item.submitted_at)}
                </td>
                <td class="center" style="white-space: nowrap;">
                  ${formatDateDeterministic(item.verified_at)}
                </td>
                <td class="right mono bold" style="white-space: nowrap;">
                  ${formatRupiah(item.requested_amount)}
                </td>
                <td style="font-size: 8px; color: #334155;">
                  ${escapeHtml(item.verification_note)}
                </td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="9" class="center" style="padding: 20px; color: #64748b;">Tidak ada data laporan hibah yang sesuai dengan kriteria filter.</td></tr>`;

  const templatePath = path.join(
    process.cwd(),
    "src/shared/templates/laporan-export-hibah.html",
  );
  let html = fs.readFileSync(templatePath, "utf8");

  const todayStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const preparedData: Record<string, any> = {
    logo: logoBase64,
    rowsDetail,
    total_data: dataList.length.toLocaleString("id-ID"),
    sum_pending: summary.total_pending_verification.toLocaleString("id-ID"),
    sum_verified: summary.total_verified.toLocaleString("id-ID"),
    sum_rejected: summary.total_rejected.toLocaleString("id-ID"),
    sum_approved_amount: formatRupiah(summary.total_approved_amount),
    tanggal_cetak: todayStr,
    tanggal_ttd: todayStr,
    filter_applied_table: generateFilterTableSummary(filterParams),
    nama_admin: escapeHtml(metaInfo?.adminName || "Administrator Bagian Kesra"),
    nama_penandatangan: escapeHtml(
      metaInfo?.signedBy || "Kepala Bagian Kesejahteraan Rakyat",
    ),
    nip_penandatangan: escapeHtml(metaInfo?.nip || "19780412 200501 1 008"),
  };

  Object.entries(preparedData).forEach(([key, value]) => {
    const regex = new RegExp(`{{\\s*${escapeRegex(key)}\\s*}}`, "g");
    html = html.replace(regex, String(value ?? ""));
  });

  return html;
}
