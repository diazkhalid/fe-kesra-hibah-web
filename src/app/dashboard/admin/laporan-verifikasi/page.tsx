"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronRight,
  CheckCircle2,
  FileCheck2,
  Hourglass,
  XCircle,
  Search,
  Filter,
  RotateCcw,
  Download,
  Printer,
  Calendar,
  Building2,
  User,
  ChevronLeft,
  Eye,
  X,
  Banknote,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAdminLaporan } from "@/features/admin-laporan/hooks/useLaporan.hook";
import { GrantReportParams } from "@/features/admin-laporan/types/laporan.type";
import { GrantApplicationStatus } from "@/features/pemohon-pengajuan/types/pengajuan.type";

const STATUS_META: Record<
  GrantApplicationStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  menunggu_verifikasi: {
    label: "Menunggu Verifikasi",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
  },
  terverifikasi: {
    label: "Terverifikasi",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  ditolak: {
    label: "Ditolak",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    dotClass: "bg-red-500",
  },
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateIndonesian(isoDate?: string | null): string {
  if (!isoDate) return "-";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function LaporanHasilVerifikasiPage() {
  const {
    laporanList,
    summary,
    isLoading,
    params,
    pagination,
    fetchLaporan,
    updateFilters,
    setPage,
    setRowsPerPage,
    resetFilters,
    error: reportError,
    clearError,
  } = useAdminLaporan();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  // State Input Filter Lokal (sesuai GrantReportParams)
  const [filterForm, setFilterForm] = useState<{
    fiscal_year: string;
    status: "" | GrantApplicationStatus;
    period_start: string;
    period_end: string;
    organization_name: string;
    submission_number: string;
  }>({
    fiscal_year: "",
    status: "",
    period_start: "",
    period_end: "",
    organization_name: "",
    submission_number: "",
  });

  // Fetch data laporan otomatis setiap kali params berubah
  useEffect(() => {
    fetchLaporan();
  }, [fetchLaporan]);

  const availableYears = [2027, 2026, 2025, 2024];
  const startIndex = (pagination.page - 1) * pagination.rows_per_page;

  const hasActiveFilter = Boolean(
    params.fiscal_year ||
    params.status ||
    params.period_start ||
    params.period_end ||
    params.organization_name ||
    params.submission_number,
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const payload: Partial<GrantReportParams> = {
      fiscal_year: filterForm.fiscal_year
        ? Number(filterForm.fiscal_year)
        : undefined,
      status: filterForm.status || undefined,
      period_start: filterForm.period_start || undefined,
      period_end: filterForm.period_end || undefined,
      organization_name: filterForm.organization_name.trim() || undefined,
      submission_number: filterForm.submission_number.trim() || undefined,
    };

    updateFilters(payload);
  };

  const handleResetFilter = () => {
    setFilterForm({
      fiscal_year: "",
      status: "",
      period_start: "",
      period_end: "",
      organization_name: "",
      submission_number: "",
    });
    clearError();
    resetFilters();
  };

  const handleQuickStatusFilter = (status: "" | GrantApplicationStatus) => {
    setFilterForm((prev) => ({ ...prev, status }));
    clearError();
    updateFilters({ status: status || undefined });
  };

  const handleExportCSV = () => {
    if (laporanList.length === 0) {
      showToast("Tidak ada data laporan untuk diekspor.");
      return;
    }

    const headers = [
      "No",
      "Nomor Pengajuan",
      "Nama Organisasi",
      "Nama Pemohon",
      "Status",
      "Tanggal Pengajuan",
      "Tanggal Verifikasi",
      "Jumlah Dana",
      "Catatan",
    ];

    const rows = laporanList.map((r, i) => {
      const statusLabel = STATUS_META[r.status]?.label ?? r.status;
      return [
        startIndex + i + 1,
        `"${r.submission_number}"`,
        `"${(r.organization_name || "-").replace(/"/g, '""')}"`,
        `"${(r.applicant_name || "-").replace(/"/g, '""')}"`,
        `"${statusLabel}"`,
        `"${formatDateIndonesian(r.submitted_at)}"`,
        `"${formatDateIndonesian(r.verified_at)}"`,
        r.requested_amount,
        `"${(r.verification_note || "-").replace(/"/g, '""')}"`,
      ];
    });

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Hasil_Verifikasi_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Laporan berhasil diekspor ke CSV/Excel.");
  };

  const handlePrintReport = async () => {
    if (laporanList.length === 0) {
      showToast("Tidak ada data laporan untuk dicetak ke PDF.");
      return;
    }

    setIsExportingPdf(true);
    try {
      const response = await fetch("/api/export/laporan-hibah", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: laporanList,
          filter: params,
          summary,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || "Gagal membuat dokumen PDF.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `Laporan_Hasil_Verifikasi_${params.fiscal_year || "Semua_Tahun"}.pdf`,
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showToast(
        `Berhasil mengunduh PDF laporan (${laporanList.length} data pengajuan).`,
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mencetak PDF.";
      showToast(message);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* =====================================================================
          HEADER HALAMAN
      ====================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 print:hidden"
          >
            <Link
              href="/dashboard/admin"
              className="hover:text-app-primary transition-colors"
            >
              Dashboard
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-app-primary font-bold">
              Laporan Hasil Verifikasi
            </span>
          </nav>

          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Laporan Hasil Verifikasi
          </h1>
          <p className="text-xs text-slate-500">
            Rekapitulasi data pengajuan hibah dan hasil verifikasi administrasi
            oleh Bagian Kesejahteraan Rakyat Kabupaten Sumbawa.
          </p>
        </div>

        {/* Tombol Cetak & Export Laporan */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto print:hidden">
          <button
            type="button"
            onClick={handlePrintReport}
            disabled={isLoading || isExportingPdf || laporanList.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-app-primary" />
                <span>Menyiapkan PDF...</span>
              </>
            ) : (
              <>
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Cetak Laporan</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={isLoading || laporanList.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-app-primary hover:bg-app-primary-800 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-app-secondary" />
            <span>Export Excel / CSV</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Banner Error API */}
      {reportError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700 print:hidden"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{reportError}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchLaporan()}
            className="px-3 py-1 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 text-[11px] font-bold cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* =====================================================================
          B. RINGKASAN LAPORAN (4 KARTU SESUAI GrantReportSummary)
      ====================================================================== */}
      <section
        aria-label="Ringkasan Laporan Verifikasi"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* 1. Menunggu Verifikasi */}
        <button
          type="button"
          onClick={() =>
            handleQuickStatusFilter(
              params.status === "menunggu_verifikasi"
                ? ""
                : "menunggu_verifikasi",
            )
          }
          className={`text-left rounded-2xl bg-white border p-4.5 shadow-2xs transition-all cursor-pointer ${
            params.status === "menunggu_verifikasi"
              ? "border-sky-500 ring-2 ring-sky-500/15"
              : "border-slate-200/80 hover:border-sky-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">
              Menunggu Verifikasi
            </span>
            <div className="w-8.5 h-8.5 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Hourglass className="w-4 h-4 stroke-[2.2]" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">
            {summary.total_pending_verification.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-normal text-slate-500">Proposal</span>
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-sky-600">
            Dalam proses pemeriksaan berkas
          </p>
        </button>

        {/* 2. Terverifikasi */}
        <button
          type="button"
          onClick={() =>
            handleQuickStatusFilter(
              params.status === "terverifikasi" ? "" : "terverifikasi",
            )
          }
          className={`text-left rounded-2xl bg-white border p-4.5 shadow-2xs transition-all cursor-pointer ${
            params.status === "terverifikasi"
              ? "border-emerald-500 ring-2 ring-emerald-500/15"
              : "border-slate-200/80 hover:border-emerald-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">
              Terverifikasi
            </span>
            <div className="w-8.5 h-8.5 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileCheck2 className="w-4 h-4 stroke-[2.2]" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">
            {summary.total_verified.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-normal text-slate-500">Proposal</span>
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-emerald-600">
            Lolos verifikasi administrasi
          </p>
        </button>

        {/* 3. Ditolak */}
        <button
          type="button"
          onClick={() =>
            handleQuickStatusFilter(
              params.status === "ditolak" ? "" : "ditolak",
            )
          }
          className={`text-left rounded-2xl bg-white border p-4.5 shadow-2xs transition-all cursor-pointer ${
            params.status === "ditolak"
              ? "border-red-500 ring-2 ring-red-500/15"
              : "border-slate-200/80 hover:border-red-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">
              Ditolak
            </span>
            <div className="w-8.5 h-8.5 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <XCircle className="w-4 h-4 stroke-[2.2]" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">
            {summary.total_rejected.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-normal text-slate-500">Proposal</span>
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-red-600">
            Tidak memenuhi persyaratan
          </p>
        </button>

        {/* 4. Total Nominal Disetujui */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">
              Total Dana Disetujui
            </span>
            <div className="w-8.5 h-8.5 rounded-xl bg-app-primary-50 text-app-primary flex items-center justify-center">
              <Banknote className="w-4 h-4 stroke-[2.2]" />
            </div>
          </div>
          <p className="mt-2.5 text-xl sm:text-2xl font-extrabold text-app-primary truncate">
            {formatRupiah(summary.total_approved_amount)}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-slate-500">
            Akumulasi dana proposal terverifikasi
          </p>
        </div>
      </section>

      {/* =====================================================================
          A. FILTER LAPORAN (SESUAI GrantReportParams)
      ====================================================================== */}
      <section
        aria-label="Filter Laporan Verifikasi"
        className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-2xs print:hidden"
      >
        <form onSubmit={handleApplyFilter} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
            {/* 1. fiscal_year */}
            <div className="lg:col-span-2 space-y-1.5">
              <label
                htmlFor="filter-fiscal-year"
                className="block text-[11px] font-bold text-slate-700"
              >
                Tahun Anggaran
              </label>
              <select
                id="filter-fiscal-year"
                value={filterForm.fiscal_year}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    fiscal_year: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
              >
                <option value="">Semua Tahun</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    Tahun {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. status */}
            <div className="lg:col-span-2 space-y-1.5">
              <label
                htmlFor="filter-status"
                className="block text-[11px] font-bold text-slate-700"
              >
                Status
              </label>
              <select
                id="filter-status"
                value={filterForm.status}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    status: e.target.value as "" | GrantApplicationStatus,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
              >
                <option value="">Semua Status</option>
                <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                <option value="terverifikasi">Terverifikasi</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>

            {/* 3. period_start & period_end */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-period-start"
                  className="block text-[11px] font-bold text-slate-700"
                >
                  Periode Awal
                </label>
                <input
                  id="filter-period-start"
                  type="date"
                  value={filterForm.period_start}
                  onChange={(e) =>
                    setFilterForm((prev) => ({
                      ...prev,
                      period_start: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-[11px] text-slate-900 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="filter-period-end"
                  className="block text-[11px] font-bold text-slate-700"
                >
                  Periode Akhir
                </label>
                <input
                  id="filter-period-end"
                  type="date"
                  value={filterForm.period_end}
                  onChange={(e) =>
                    setFilterForm((prev) => ({
                      ...prev,
                      period_end: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-[11px] text-slate-900 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
                />
              </div>
            </div>

            {/* 4. organization_name */}
            <div className="lg:col-span-2 space-y-1.5">
              <label
                htmlFor="filter-organization-name"
                className="block text-[11px] font-bold text-slate-700"
              >
                Nama Organisasi
              </label>
              <input
                id="filter-organization-name"
                type="text"
                value={filterForm.organization_name}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    organization_name: e.target.value,
                  }))
                }
                placeholder="Cari lembaga..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
              />
            </div>

            {/* 5. submission_number */}
            <div className="lg:col-span-2 space-y-1.5">
              <label
                htmlFor="filter-submission-number"
                className="block text-[11px] font-bold text-slate-700"
              >
                Nomor Pengajuan
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                <input
                  id="filter-submission-number"
                  type="text"
                  value={filterForm.submission_number}
                  onChange={(e) =>
                    setFilterForm((prev) => ({
                      ...prev,
                      submission_number: e.target.value,
                    }))
                  }
                  placeholder="HIB-2026-..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilter}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filter</span>
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-app-primary hover:bg-app-primary-800 disabled:opacity-60 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-app-secondary" />
              ) : (
                <Filter className="w-3.5 h-3.5 text-app-secondary" />
              )}
              <span>Terapkan Filter</span>
            </button>
          </div>
        </form>
      </section>

      {/* =====================================================================
          C. TABEL HASIL VERIFIKASI (GrantReportItem)
      ====================================================================== */}
      <section
        aria-label="Tabel Hasil Verifikasi"
        className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden"
      >
        {/* DESKTOP TABLE */}
        <div className="hidden xl:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-3 w-11 text-center">No.</th>
                <th className="py-3.5 px-3 whitespace-nowrap">
                  Nomor Pengajuan
                </th>
                <th className="py-3.5 px-3">Nama Organisasi</th>
                <th className="py-3.5 px-3">Nama Pemohon</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Status</th>
                <th className="py-3.5 px-3 whitespace-nowrap">
                  Tanggal Pengajuan
                </th>
                <th className="py-3.5 px-3 whitespace-nowrap">
                  Tanggal Verifikasi
                </th>
                <th className="py-3.5 px-3 whitespace-nowrap">Jumlah Dana</th>
                <th className="py-3.5 px-3">Catatan Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-app-primary" />
                      <span>Memuat data laporan verifikasi...</span>
                    </div>
                  </td>
                </tr>
              ) : laporanList.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-xs text-slate-500"
                  >
                    Tidak ada data pengajuan yang sesuai dengan filter laporan.
                  </td>
                </tr>
              ) : (
                laporanList.map((item, idx) => {
                  const statusMeta =
                    STATUS_META[item.status] ?? STATUS_META.menunggu_verifikasi;

                  return (
                    <tr
                      key={item.submission_id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* 1. Nomor */}
                      <td className="py-3.5 px-3 text-center font-semibold text-slate-500 align-top">
                        {startIndex + idx + 1}
                      </td>

                      {/* 2. Nomor Pengajuan */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <Link
                          href={`/dashboard/admin/data-pengajuan/${item.submission_id}`}
                          className="font-extrabold text-app-primary hover:underline text-[11.5px]"
                        >
                          {item.submission_number}
                        </Link>
                      </td>

                      {/* 3. Nama Organisasi */}
                      <td className="py-3.5 px-3 align-top max-w-[175px]">
                        <div className="flex items-start gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-app-secondary-600 shrink-0 mt-0.5" />
                          <span className="font-bold text-slate-800 leading-snug line-clamp-2">
                            {item.organization_name}
                          </span>
                        </div>
                      </td>

                      {/* 4. Nama Pemohon */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{item.applicant_name}</span>
                        </div>
                      </td>

                      {/* 5. Status */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-bold ${statusMeta.badgeClass}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`}
                          />
                          {statusMeta.label}
                        </span>
                      </td>

                      {/* 6. Tanggal Pengajuan */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap text-slate-600">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDateIndonesian(item.submitted_at)}</span>
                        </div>
                      </td>

                      {/* 7. Tanggal Verifikasi */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap text-slate-700 font-semibold">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{formatDateIndonesian(item.verified_at)}</span>
                        </div>
                      </td>

                      {/* 8. Jumlah Dana */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap font-extrabold text-slate-900">
                        {formatRupiah(item.requested_amount)}
                      </td>

                      {/* 9. Catatan */}
                      <td className="py-3.5 px-3 align-top max-w-[260px]">
                        <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                          {item.verification_note || "-"}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 align-top text-right whitespace-nowrap">
                        <div className="relative inline-flex items-center gap-1.5">
                          <Link
                            href={`/dashboard/admin/data-pengajuan/${item.submission_id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-app-primary hover:border-app-primary text-slate-700 hover:text-white text-[11px] font-bold transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE & TABLET CARDS (< xl) */}
        <div className="xl:hidden divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-10 text-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-app-primary" />
                <span>Memuat data laporan verifikasi...</span>
              </div>
            </div>
          ) : laporanList.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Tidak ada data laporan verifikasi.
            </div>
          ) : (
            laporanList.map((item, idx) => {
              const statusMeta =
                STATUS_META[item.status] ?? STATUS_META.menunggu_verifikasi;

              return (
                <div key={item.submission_id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-400">
                        #{startIndex + idx + 1}
                      </span>
                      <span className="text-xs font-extrabold text-app-primary">
                        {item.submission_number}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${statusMeta.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`}
                      />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {item.organization_name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Pemohon: {item.applicant_name} • Usulan:{" "}
                      <strong className="text-slate-800">
                        {formatRupiah(item.requested_amount)}
                      </strong>
                    </p>
                    <p className="text-[10.5px] text-slate-500 mt-1">
                      Diajukan: {formatDateIndonesian(item.submitted_at)} •
                      Diverifikasi:{" "}
                      <strong className="text-slate-700">
                        {formatDateIndonesian(item.verified_at)}
                      </strong>
                    </p>
                  </div>

                  {item.verification_note && (
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-[11px] text-slate-600 leading-relaxed">
                      <strong className="text-slate-700">Catatan:</strong>{" "}
                      {item.verification_note}
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <Link
                      href={`/dashboard/admin/data-pengajuan/${item.submission_id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-app-primary-50 text-app-primary text-[11px] font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat Berkas</span>
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* PAGINATION (BACKEND PAGINATION META) */}
        <div className="px-4 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs print:hidden">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5">
              <span>Tampilkan</span>
              <select
                value={pagination.rows_per_page}
                disabled={isLoading}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-800 focus:border-app-primary focus:outline-none disabled:opacity-60"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>data</span>
            </div>

            <span className="text-slate-300">|</span>

            <span>
              Menampilkan{" "}
              <strong className="text-slate-800">
                {pagination.total === 0 ? 0 : startIndex + 1}
              </strong>
              –
              <strong className="text-slate-800">
                {Math.min(
                  startIndex + pagination.rows_per_page,
                  pagination.total,
                )}
              </strong>{" "}
              dari{" "}
              <strong className="text-slate-800">{pagination.total}</strong>{" "}
              laporan
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(pagination.page - 1)}
              disabled={isLoading || pagination.page <= 1}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-45 text-[11px] font-semibold text-slate-700 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>

            {Array.from(
              { length: pagination.total_pages },
              (_, i) => i + 1,
            ).map((num) => (
              <button
                key={num}
                type="button"
                disabled={isLoading}
                onClick={() => setPage(num)}
                className={`w-8 h-8 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer disabled:opacity-60 ${
                  num === pagination.page
                    ? "bg-app-primary text-white shadow-2xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setPage(pagination.page + 1)}
              disabled={isLoading || pagination.page >= pagination.total_pages}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-45 text-[11px] font-semibold text-slate-700 cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
