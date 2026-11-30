"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import {
  FolderKanban,
  Sparkles,
  Hourglass,
  CheckCircle2,
  XCircle,
  Eye,
  ArrowUpRight,
  Building2,
  Calendar,
  PieChart,
  FileSpreadsheet,
  PlusCircle,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { usePemohonDashboard } from "@/features/pemohon-dashboard/hooks/useDashboard.hook";
import { RecentSubmission } from "@/features/pemohon-dashboard/types/dashboard.type";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

type SubmissionStatus = RecentSubmission["status"];

const STATUS_META: Record<
  SubmissionStatus,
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
  }).format(amount || 0);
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

export default function PemohonDashboardPage() {
  const {
    applicantName,
    summary,
    recentSubmissions,
    isLoading,
    fetchDashboard,
    error,
  } = usePemohonDashboard();

  const [tableFilter, setTableFilter] = useState<"all" | SubmissionStatus>(
    "all",
  );

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // =========================================================================
  // KONFIGURASI APEXCHART: PROPORSI STATUS PENGAJUAN PEMOHON
  // =========================================================================
  const statusChartOptions: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
    },
    labels: ["Terverifikasi", "Menunggu Verifikasi", "Ditolak"],
    colors: ["#10b981", "#0ea5e9", "#ef4444"],
    stroke: {
      width: 3,
      colors: ["#ffffff"],
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748b",
            },
            value: {
              show: true,
              fontSize: "20px",
              fontWeight: 800,
              color: "#0f172a",
            },
            total: {
              show: true,
              label: "Total Usulan",
              fontSize: "10px",
              fontWeight: 700,
              color: "#64748b",
              formatter: () => `${summary.total_submissions}`,
            },
          },
        },
      },
    },
    dataLabels: { enabled: false },
    legend: {
      position: "bottom",
      fontSize: "11px",
      fontWeight: 600,
      markers: { size: 5, shape: "circle" },
    },
    tooltip: {
      y: {
        formatter: (val) => `${val} Pengajuan`,
      },
    },
  };

  const statusChartSeries = [
    summary.verified,
    summary.pending_verification,
    summary.rejected,
  ];

  const filteredSubmissions =
    tableFilter === "all"
      ? recentSubmissions
      : recentSubmissions.filter((s) => s.status === tableFilter);

  const totalForPercent = Math.max(1, summary.total_submissions);

  return (
    <div className="space-y-6 pb-10">
      {/* =====================================================================
          HEADER DASHBOARD PEMOHON
      ====================================================================== */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-app-primary-950 via-app-primary-900 to-app-primary p-5 sm:p-7 text-white shadow-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-app-secondary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-60 h-60 rounded-full bg-sky-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff14_1px,transparent_1px)] [background-size:20px_20px] opacity-50"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-[10.5px] font-semibold text-app-secondary-200">
              <Sparkles className="w-3 h-3 text-app-secondary" />
              <span>Portal Layanan E-Hibah • Kabupaten Sumbawa</span>
            </div>

            <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white leading-snug">
              Selamat Datang{applicantName ? `, ${applicantName}` : ""}
            </h1>

            <p className="text-xs sm:text-[13px] text-app-primary-100 leading-relaxed">
              Pantau status verifikasi proposal bantuan hibah lembaga Anda,
              kelola pengajuan, dan ajukan permohonan baru secara transparan.
            </p>
          </div>

          {/* Pintasan Cepat Pemohon */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/dashboard/pemohon/riwayat-pengajuan"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-white bg-white/12 hover:bg-white/20 border border-white/20 backdrop-blur-sm transition-all"
            >
              <FileSpreadsheet className="w-4 h-4 text-app-secondary" />
              <span>Daftar Pengajuan</span>
            </Link>

            <Link
              href="/dashboard/pemohon/buat-pengajuan"
              className="inline-flex items-center justify-center gap-2 px-4.5 py-2.5 rounded-full text-xs font-bold text-app-primary-950 bg-gradient-to-r from-app-secondary to-app-secondary-400 hover:from-app-secondary-400 hover:to-app-secondary-300 shadow-lg shadow-black/20 transition-all group"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.3]" />
              <span>Ajukan Hibah Baru</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Banner Error API */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchDashboard()}
            className="px-3 py-1 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 text-[11px] font-bold cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* =====================================================================
          RINGKASAN STATISTIK PENGAJUAN (4 KOLOM)
      ====================================================================== */}
      <section
        aria-label="Statistik Pengajuan Pemohon"
        className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {/* 1. Total Pengajuan */}
          <div className="p-4.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500">
                Total Pengajuan
              </span>
              <span className="w-8 h-8 rounded-xl bg-app-primary-50 text-app-primary flex items-center justify-center">
                <FolderKanban className="w-4 h-4 stroke-[2.2]" />
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {isLoading ? "-" : summary.total_submissions}
              </p>
              <span className="text-[10.5px] font-semibold text-app-primary">
                Semua berkas
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-full rounded-full bg-app-primary" />
            </div>
          </div>

          {/* 2. Menunggu Verifikasi */}
          <div className="p-4.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500">
                Menunggu Verifikasi
              </span>
              <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Hourglass className="w-4 h-4 stroke-[2.2]" />
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {isLoading ? "-" : summary.pending_verification}
              </p>
              <span className="text-[10.5px] font-semibold text-sky-600">
                Sedang diperiksa
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500 transition-all"
                style={{
                  width: `${
                    (summary.pending_verification / totalForPercent) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          {/* 3. Terverifikasi */}
          <div className="p-4.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500">
                Terverifikasi
              </span>
              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {isLoading ? "-" : summary.verified}
              </p>
              <span className="text-[10.5px] font-semibold text-emerald-600">
                Lolos administrasi
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{
                  width: `${(summary.verified / totalForPercent) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* 4. Ditolak */}
          <div className="p-4.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500">
                Ditolak
              </span>
              <span className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <XCircle className="w-4 h-4 stroke-[2.2]" />
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {isLoading ? "-" : summary.rejected}
              </p>
              <span className="text-[10.5px] font-semibold text-red-600">
                Tidak memenuhi syarat
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-red-500 transition-all"
                style={{
                  width: `${(summary.rejected / totalForPercent) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          GRAFIK STATUS & TABEL PENGAJUAN TERBARU
      ====================================================================== */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* KIRI (4 KOLOM): GRAFIK BERDASARKAN STATUS */}
        <div className="xl:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-8.5 h-8.5 rounded-xl bg-app-secondary-50 text-app-secondary-700 flex items-center justify-center shrink-0">
              <PieChart className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Proporsi Status Pengajuan
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Distribusi status seluruh berkas hibah Anda
              </p>
            </div>
          </div>

          <div className="my-auto pt-3">
            {isLoading ? (
              <div className="h-[265px] flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-app-primary" />
              </div>
            ) : (
              <Chart
                options={statusChartOptions}
                series={statusChartSeries}
                type="donut"
                height={265}
                width="100%"
              />
            )}
          </div>
        </div>

        {/* KANAN (8 KOLOM): PENGAJUAN TERBARU */}
        <div
          aria-label="Pengajuan Terbaru"
          className="xl:col-span-8 rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden"
        >
          <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                  Pengajuan Terbaru
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Daftar permohonan bantuan hibah terakhir yang Anda ajukan.
                </p>
              </div>

              <Link
                href="/dashboard/pemohon/pengajuan"
                className="inline-flex items-center gap-1 text-xs font-bold text-app-primary hover:text-app-primary-800 transition-colors self-start sm:self-auto"
              >
                <span>Lihat Semua Pengajuan</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Tab Filter Cepat */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setTableFilter("all")}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors shrink-0 cursor-pointer ${
                  tableFilter === "all"
                    ? "bg-app-primary text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                Semua ({recentSubmissions.length})
              </button>

              {(Object.keys(STATUS_META) as SubmissionStatus[]).map((key) => {
                const cfg = STATUS_META[key];
                const count = recentSubmissions.filter(
                  (s) => s.status === key,
                ).length;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTableFilter(key)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors shrink-0 cursor-pointer ${
                      tableFilter === key
                        ? "bg-app-primary text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                    }`}
                  >
                    {cfg.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAMPILAN TABEL DESKTOP */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    Nomor Pengajuan
                  </th>
                  <th className="py-3.5 px-4">Nama Organisasi</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    Tanggal Diajukan
                  </th>
                  <th className="py-3.5 px-4">Nama Kegiatan</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center">
                      <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin text-app-primary" />
                        <span>Memuat data pengajuan terbaru...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredSubmissions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-xs text-slate-500"
                    >
                      Belum ada pengajuan yang sesuai dengan filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredSubmissions.map((item) => {
                    const statusInfo =
                      STATUS_META[item.status] ??
                      STATUS_META.menunggu_verifikasi;
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <span className="font-extrabold text-app-primary text-[11.5px] font-mono">
                            {item.submission_number}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top max-w-[180px]">
                          <div className="flex items-start gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-app-secondary-600 shrink-0 mt-0.5" />
                            <span className="font-bold text-slate-800 leading-snug line-clamp-2">
                              {item.organization_name}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top whitespace-nowrap text-slate-600">
                          <div className="flex items-center gap-1.5 text-[11.5px]">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {formatDateIndonesian(item.submitted_at)}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top max-w-xs">
                          <p className="font-semibold text-slate-700 leading-snug line-clamp-2">
                            {item.activity_name}
                          </p>
                          <p className="text-[10.5px] font-bold text-slate-400 mt-0.5">
                            Usulan: {formatRupiah(item.requested_amount)}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-bold ${statusInfo.badgeClass}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`}
                            />
                            {statusInfo.label}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                          <Link
                            href={`/dashboard/pemohon/pengajuan/${item.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-app-primary hover:border-app-primary text-slate-700 hover:text-white text-[11px] font-bold transition-all shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* TAMPILAN KARTU MOBILE */}
          <div className="md:hidden divide-y divide-slate-100">
            {isLoading ? (
              <div className="p-8 text-center">
                <Loader2 className="w-5 h-5 animate-spin text-app-primary mx-auto" />
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Belum ada pengajuan yang sesuai dengan filter ini.
              </div>
            ) : (
              filteredSubmissions.map((item) => {
                const statusInfo =
                  STATUS_META[item.status] ?? STATUS_META.menunggu_verifikasi;
                return (
                  <div key={item.id} className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-extrabold text-app-primary font-mono">
                        {item.submission_number}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${statusInfo.badgeClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`}
                        />
                        {statusInfo.label}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold text-slate-600">
                        {item.organization_name}
                      </p>
                      <p className="text-xs font-semibold text-slate-800 leading-snug mt-0.5">
                        {item.activity_name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                      <span className="text-[10.5px] text-slate-500">
                        {formatDateIndonesian(item.submitted_at)} •{" "}
                        {formatRupiah(item.requested_amount)}
                      </span>
                      <Link
                        href={`/dashboard/pemohon/pengajuan/${item.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-app-primary-50 text-app-primary text-[11px] font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail</span>
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
