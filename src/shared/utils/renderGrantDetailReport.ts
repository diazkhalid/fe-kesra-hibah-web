/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from "fs";
import path from "path";
import { AdminGrantApplicationDetail } from "@/features/admin-pengajuan/types/pengajuan.type";

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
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

function formatDateIndonesian(isoDate?: string | null): string {
  if (!isoDate) return "-";
  const datePart = isoDate.split("T")[0];
  const parts = datePart.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, monthStr, dayStr] = parts;
  const monthLabel = MONTHS_ID[Number(monthStr) - 1];
  return monthLabel ? `${dayStr} ${monthLabel} ${year}` : isoDate;
}

function formatDateTimeIndonesian(isoDate?: string | null): string {
  if (!isoDate) return "-";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const dateStr = parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const timeStr = parsed.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dateStr}, ${timeStr} WITA`;
}

function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "-";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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

function getDocReviewInfo(
  reviewStatus?: string | null,
  hasFile?: boolean,
): {
  label: string;
  cssClass: string;
} {
  if (!hasFile) {
    return { label: "Tidak Dilampirkan", cssClass: "status-default" };
  }
  switch (reviewStatus) {
    case "sesuai":
      return { label: "Sesuai", cssClass: "status-verified" };
    case "tidak_sesuai":
      return { label: "Tidak Sesuai", cssClass: "status-rejected" };
    case "belum_diperiksa":
    default:
      return { label: "Terlampir", cssClass: "status-waiting" };
  }
}

export async function renderGrantDetailReport(
  detail: AdminGrantApplicationDetail,
  logoBase64: string,
  metaInfo?: { signedBy?: string; nip?: string },
) {
  const {
    applicant,
    organization,
    activity,
    documents = [],
    verification_reviews = [],
    status_history = [],
  } = detail;

  const statusInfo = getStatusInfo(detail.status);
  const attachedDocsCount = documents.filter((d) =>
    Boolean(d.download_url),
  ).length;

  // Ambil review verifikasi terbaru
  const sortedReviews = [...verification_reviews].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const latestReview = sortedReviews[0] ?? null;

  // Render tabel dokumen
  const documentRows =
    documents.length > 0
      ? documents
          .map((doc, idx) => {
            const hasFile = Boolean(doc.download_url);
            const docStatus = getDocReviewInfo(doc.review_status, hasFile);
            return `
              <tr>
                <td class="center bold">${idx + 1}</td>
                <td>
                  <strong>${escapeHtml(doc.display_name)}</strong><br />
                  <span style="font-size: 7.5px; color: #64748b;">
                    ${doc.is_required ? "Dokumen Wajib" : "Dokumen Opsional"}
                  </span>
                </td>
                <td>
                  ${
                    hasFile
                      ? `<span class="mono" style="font-size: 7.5px;">${escapeHtml(doc.original_filename)}</span><br />
                         <span style="font-size: 7.5px; color: #64748b;">${formatBytes(doc.file_size_bytes)}</span>`
                      : `<span style="color: #94a3b8; font-style: italic;">-</span>`
                  }
                </td>
                <td class="center">
                  <span class="status-pill ${docStatus.cssClass}">
                    ${escapeHtml(docStatus.label)}
                  </span>
                </td>
                <td>${escapeHtml(doc.review_note)}</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="5" class="center" style="padding: 12px; color: #64748b;">Tidak ada daftar dokumen persyaratan.</td></tr>`;

  // Render tabel riwayat status
  const historyRows =
    status_history.length > 0
      ? status_history
          .map((h) => {
            const hStatus = getStatusInfo(h.status);
            return `
              <tr>
                <td class="mono" style="font-size: 7.8px; white-space: nowrap;">
                  ${formatDateTimeIndonesian(h.occurred_at)}
                </td>
                <td class="center">
                  <span class="status-pill ${hStatus.cssClass}">
                    ${escapeHtml(hStatus.label)}
                  </span>
                </td>
                <td><strong>${escapeHtml(h.title)}</strong></td>
                <td>${escapeHtml(h.description)}</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="4" class="center" style="padding: 12px; color: #64748b;">Belum ada catatan linimasa status.</td></tr>`;

  const genderLabel =
    applicant.gender === "L"
      ? "Laki-laki"
      : applicant.gender === "P"
        ? "Perempuan"
        : applicant.gender || "-";

  const templatePath = path.join(
    process.cwd(),
    "src/shared/templates/laporan-detail-hibah.html",
  );
  let html = fs.readFileSync(templatePath, "utf8");

  const todayStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const preparedData: Record<string, any> = {
    logo: logoBase64,
    submission_number: escapeHtml(detail.submission_number),
    tanggal_cetak: todayStr,
    tanggal_ttd: todayStr,
    fiscal_year: escapeHtml(detail.fiscal_year),
    field: escapeHtml(detail.field),
    status_label: escapeHtml(statusInfo.label),
    status_class: statusInfo.cssClass,
    submitted_at: formatDateTimeIndonesian(detail.submitted_at),
    requested_amount: formatRupiah(detail.requested_amount),
    latest_review_date: latestReview
      ? formatDateTimeIndonesian(latestReview.created_at)
      : "-",
    latest_review_note: escapeHtml(
      latestReview?.note ||
        "Berkas administrasi telah dinyatakan lengkap dan memenuhi syarat.",
    ),

    // Identitas Pemohon
    applicant_full_name: escapeHtml(applicant.full_name),
    applicant_nik: escapeHtml(applicant.nik),
    applicant_birth_place: escapeHtml(applicant.birth_place),
    applicant_birth_date: formatDateIndonesian(applicant.birth_date),
    applicant_gender: escapeHtml(genderLabel),
    applicant_phone: escapeHtml(applicant.phone),
    applicant_email: escapeHtml(applicant.email),
    applicant_address: escapeHtml(applicant.address),

    // Identitas Organisasi
    org_name: escapeHtml(organization.name),
    org_type: escapeHtml(organization.organization_type),
    org_deed_number: escapeHtml(organization.deed_number),
    org_established_on: formatDateIndonesian(organization.established_on),
    org_registration_number: escapeHtml(organization.registration_number),
    org_chair_name: escapeHtml(organization.chair_name),
    org_chair_phone: escapeHtml(organization.chair_phone),
    org_secretary_name: escapeHtml(organization.secretary_name),
    org_treasurer_name: escapeHtml(organization.treasurer_name),
    org_address: escapeHtml(organization.address),

    // Substansi Kegiatan
    activity_name: escapeHtml(activity.activity_name),
    activity_location: escapeHtml(activity.activity_location),
    activity_period: escapeHtml(activity.activity_period),
    activity_background: escapeHtml(activity.background),
    activity_objectives: escapeHtml(activity.objectives),
    activity_expected_benefits: escapeHtml(activity.expected_benefits),

    // Dokumen & Riwayat
    attached_docs_count: attachedDocsCount,
    total_docs_count: documents.length,
    documentRows,
    historyRows,

    // Pengesahan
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
