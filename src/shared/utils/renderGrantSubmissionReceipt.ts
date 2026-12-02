/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from "fs";
import path from "path";
import { PemohonGrantApplicationDetail } from "@/features/pemohon-pengajuan/types/pengajuan.type";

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

function formatRupiah(amount?: number | null): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "-";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateIndo(isoString?: string | null): string {
  if (!isoString) return "-";
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTimeIndo(isoString?: string | null): string {
  if (!isoString) return "-";
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;
  const datePart = parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const timePart = parsed.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart}, ${timePart} WITA`;
}

function getSubmissionStatusInfo(status?: string | null): {
  label: string;
  cssClass: string;
  defaultSummary: string;
} {
  switch (status) {
    case "terverifikasi":
      return {
        label: "Terverifikasi",
        cssClass: "status-verified",
        defaultSummary:
          "Seluruh data dan kelengkapan dokumen administrasi dinyatakan lengkap serta lolos verifikasi oleh Tim Bagian Kesra.",
      };
    case "ditolak":
      return {
        label: "Ditolak",
        cssClass: "status-rejected",
        defaultSummary:
          "Permohonan bantuan hibah tidak dapat disetujui/diproses lebih lanjut berdasarkan hasil evaluasi administrasi.",
      };
    case "menunggu_verifikasi":
    default:
      return {
        label: "Menunggu Verifikasi",
        cssClass: "status-waiting",
        defaultSummary:
          "Berkas pengajuan telah diterima sistem dan sedang menunggu proses verifikasi oleh Tim Admin Bagian Kesra.",
      };
  }
}

function getDocReviewInfo(
  isAttached: boolean,
  reviewStatus?: string | null,
): { label: string; cssClass: string } {
  if (!isAttached) {
    return { label: "TIDAK TERLAMPIR", cssClass: "status-default" };
  }
  switch (reviewStatus) {
    case "sesuai":
      return { label: "SESUAI", cssClass: "status-verified" };
    case "tidak_sesuai":
      return { label: "TIDAK SESUAI", cssClass: "status-rejected" };
    case "belum_diperiksa":
    default:
      return { label: "BELUM DIPERIKSA", cssClass: "status-waiting" };
  }
}

export async function renderGrantSubmissionReceipt(
  submission: PemohonGrantApplicationDetail,
  logoBase64: string,
) {
  const statusInfo = getSubmissionStatusInfo(submission.status);

  const sortedReviews = [...(submission.verification_reviews || [])].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const latestReview = sortedReviews[0] ?? null;

  const reviewTitle = latestReview
    ? latestReview.decision === "terverifikasi"
      ? "Hasil Verifikasi Administrasi"
      : latestReview.decision === "ditolak"
        ? "Alasan Penolakan Pengajuan"
        : "Catatan Tim Verifikator"
    : "Keterangan Status Registrasi";

  const reviewNote = latestReview?.note || statusInfo.defaultSummary;

  const genderLabel =
    submission.applicant.gender === "L"
      ? "Laki-laki"
      : submission.applicant.gender === "P"
        ? "Perempuan"
        : submission.applicant.gender || "-";

  const attachedDocuments = submission.documents.filter((d) =>
    Boolean(d.download_url),
  );

  const documentRows =
    submission.documents.length > 0
      ? submission.documents
          .map((doc, idx) => {
            const isAttached = Boolean(doc.download_url);
            const reviewMeta = getDocReviewInfo(isAttached, doc.review_status);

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
                    isAttached
                      ? `<span class="mono" style="font-size: 7.5px;">${escapeHtml(doc.original_filename)}</span><br />
                         <span style="font-size: 7.5px; color: #64748b;">${formatBytes(doc.file_size_bytes)}</span>`
                      : `<span style="color: #94a3b8; font-style: italic;">Belum diunggah</span>`
                  }
                </td>
                <td class="center">
                  <span class="status-pill ${reviewMeta.cssClass}">
                    ${escapeHtml(reviewMeta.label)}
                  </span>
                </td>
                <td>${escapeHtml(doc.review_note)}</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="5" class="center" style="padding: 12px; color: #64748b;">Tidak ada daftar dokumen persyaratan.</td></tr>`;

  const templatePath = path.join(
    process.cwd(),
    "src/shared/templates/bukti-pengajuan-hibah.html",
  );
  let html = fs.readFileSync(templatePath, "utf8");

  const todayStr = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const preparedData: Record<string, any> = {
    logo: logoBase64,
    submission_number: escapeHtml(submission.submission_number),
    tanggal_cetak: todayStr,
    tanggal_ttd: formatDateIndo(submission.submitted_at) || todayStr,
    fiscal_year: escapeHtml(submission.fiscal_year),
    field: escapeHtml(submission.field),
    status_label: escapeHtml(statusInfo.label),
    status_class: statusInfo.cssClass,
    submitted_at: formatDateTimeIndo(submission.submitted_at),
    requested_amount: formatRupiah(
      submission.activity?.requested_amount ?? submission.requested_amount,
    ),
    review_title: escapeHtml(reviewTitle),
    review_note: escapeHtml(reviewNote),

    // Identitas Pemohon
    applicant_full_name: escapeHtml(submission.applicant.full_name),
    applicant_nik: escapeHtml(submission.applicant.nik),
    applicant_birth_place_date: escapeHtml(
      `${submission.applicant.birth_place || "-"}, ${formatDateIndo(submission.applicant.birth_date)}`,
    ),
    applicant_gender: escapeHtml(genderLabel),
    applicant_phone: escapeHtml(submission.applicant.phone),
    applicant_email: escapeHtml(submission.applicant.email),
    applicant_address: escapeHtml(submission.applicant.address),

    // Identitas Organisasi
    org_name: escapeHtml(submission.organization.name),
    org_type: escapeHtml(submission.organization.organization_type),
    org_deed_number: escapeHtml(submission.organization.deed_number),
    org_established_on: formatDateIndo(submission.organization.established_on),
    org_registration_number: escapeHtml(
      submission.organization.registration_number,
    ),
    org_chair_info: escapeHtml(
      `${submission.organization.chair_name || "-"} (${submission.organization.chair_phone || "-"})`,
    ),
    org_secretary_name: escapeHtml(submission.organization.secretary_name),
    org_treasurer_name: escapeHtml(submission.organization.treasurer_name),
    org_address: escapeHtml(submission.organization.address),

    // Informasi Kegiatan
    activity_name: escapeHtml(submission.activity.activity_name),
    activity_location: escapeHtml(submission.activity.activity_location),
    activity_period: escapeHtml(submission.activity.activity_period),
    activity_background: escapeHtml(submission.activity.background),
    activity_objectives: escapeHtml(submission.activity.objectives),
    activity_benefits: escapeHtml(submission.activity.expected_benefits),

    // Dokumen
    attached_docs: attachedDocuments.length,
    total_docs: submission.documents.length,
    documentRows,
  };

  Object.entries(preparedData).forEach(([key, value]) => {
    const regex = new RegExp(`{{\\s*${escapeRegex(key)}\\s*}}`, "g");
    html = html.replace(regex, String(value ?? ""));
  });

  return html;
}
