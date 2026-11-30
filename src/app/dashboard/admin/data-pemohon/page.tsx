"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Filter,
  RotateCcw,
  Eye,
  Calendar,
  Mail,
  Phone,
  Building2,
  ChevronRight,
  ChevronLeft,
  FolderKanban,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAdminPemohon } from "@/features/admin-pemohon/hooks/usePemohon.hook";
import { AdminApplicantIndexParams } from "@/features/admin-pemohon/types/pemohon.type";

function formatRegisteredDate(isoDate?: string | null): string {
  if (!isoDate) return "-";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminDataPemohonPage() {
  const {
    pemohonList,
    summary,
    isLoadingList,
    params,
    pagination,
    fetchPemohonList,
    updateFilters,
    setPage,
    setRowsPerPage,
    resetFilters,
    error: listError,
    clearError,
  } = useAdminPemohon();

  // State Input Filter Lokal (sesuai AdminApplicantIndexParams)
  const [filterForm, setFilterForm] = useState<{
    search: string;
    registered_from: string;
    registered_to: string;
  }>({
    search: "",
    registered_from: "",
    registered_to: "",
  });

  // Fetch daftar pemohon otomatis setiap kali params berubah
  useEffect(() => {
    fetchPemohonList();
  }, [fetchPemohonList]);

  const startIndex = (pagination.page - 1) * pagination.rows_per_page;

  const hasActiveFilter = Boolean(
    params.search || params.registered_from || params.registered_to,
  );

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const payload: Partial<AdminApplicantIndexParams> = {
      search: filterForm.search.trim() || undefined,
      registered_from: filterForm.registered_from || undefined,
      registered_to: filterForm.registered_to || undefined,
    };

    updateFilters(payload);
  };

  const handleResetFilter = () => {
    setFilterForm({
      search: "",
      registered_from: "",
      registered_to: "",
    });
    clearError();
    resetFilters();
  };

  return (
    <div className="space-y-6 pb-10">
      {/* =====================================================================
          1. HEADER HALAMAN
      ====================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500"
          >
            <Link
              href="/dashboard/admin"
              className="hover:text-app-primary transition-colors"
            >
              Dashboard
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-app-primary font-bold">Data Pemohon</span>
          </nav>

          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Data Akun Pemohon Terdaftar
          </h1>
          <p className="text-xs text-slate-500">
            Melihat dan memantau akun masyarakat serta pengurus lembaga yang
            terdaftar di portal E-Hibah Kabupaten Sumbawa.
          </p>
        </div>
      </div>

      {/* Banner Error API */}
      {listError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{listError}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchPemohonList()}
            className="px-3 py-1 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 text-[11px] font-bold cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* =====================================================================
          2. STATISTIK RINGKAS PEMOHON
      ====================================================================== */}
      <section
        aria-label="Statistik Pemohon"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">
              Total Pemohon Terdaftar
            </span>
            <div className="w-8.5 h-8.5 rounded-xl bg-app-primary-50 text-app-primary flex items-center justify-center">
              <Users className="w-4 h-4 stroke-[2.2]" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">
            {summary.total_applicants.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-normal text-slate-500">Akun</span>
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">
            Masyarakat & pengurus lembaga
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-4.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">
              Total Pengajuan Diajukan
            </span>
            <div className="w-8.5 h-8.5 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <FolderKanban className="w-4 h-4 stroke-[2.2]" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">
            {summary.total_submissions.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-normal text-slate-500">Proposal</span>
          </p>
          <p className="mt-0.5 text-[10px] text-sky-600 font-semibold">
            Akumulasi seluruh usulan hibah
          </p>
        </div>
      </section>

      {/* =====================================================================
          3. PENCARIAN & FILTER (search, registered_from, registered_to)
      ====================================================================== */}
      <section
        aria-label="Pencarian dan Filter Pemohon"
        className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-2xs"
      >
        <form onSubmit={handleApplyFilter} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            {/* 1. search */}
            <div className="md:col-span-6 space-y-1.5">
              <label
                htmlFor="filter-search"
                className="block text-[11px] font-bold text-slate-700"
              >
                Pencarian Pemohon
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                <input
                  id="filter-search"
                  type="text"
                  value={filterForm.search}
                  onChange={(e) =>
                    setFilterForm((prev) => ({
                      ...prev,
                      search: e.target.value,
                    }))
                  }
                  placeholder="Cari nama, NIK, email, no. HP, atau lembaga..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
                />
              </div>
            </div>

            {/* 2. registered_from */}
            <div className="md:col-span-3 space-y-1.5">
              <label
                htmlFor="filter-registered-from"
                className="block text-[11px] font-bold text-slate-700"
              >
                Registrasi Dari Tanggal
              </label>
              <input
                id="filter-registered-from"
                type="date"
                value={filterForm.registered_from}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    registered_from: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
              />
            </div>

            {/* 3. registered_to */}
            <div className="md:col-span-3 space-y-1.5">
              <label
                htmlFor="filter-registered-to"
                className="block text-[11px] font-bold text-slate-700"
              >
                Registrasi Sampai Tanggal
              </label>
              <input
                id="filter-registered-to"
                type="date"
                value={filterForm.registered_to}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    registered_to: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-app-primary focus:outline-none focus:ring-3 focus:ring-app-primary/15"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilter}
                disabled={isLoadingList}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filter</span>
              </button>
            )}

            <button
              type="submit"
              disabled={isLoadingList}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-app-primary hover:bg-app-primary-800 disabled:opacity-60 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              {isLoadingList ? (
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
          4. TABEL DAFTAR PEMOHON
      ====================================================================== */}
      <section
        aria-label="Tabel Daftar Pemohon"
        className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden"
      >
        {/* DESKTOP TABLE */}
        <div className="hidden xl:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-3 w-11 text-center">No.</th>
                <th className="py-3.5 px-3">Nama Lengkap & NIK</th>
                <th className="py-3.5 px-3">Email & No. HP</th>
                <th className="py-3.5 px-3">Lembaga Utama</th>
                <th className="py-3.5 px-3 whitespace-nowrap">
                  Tgl. Registrasi
                </th>
                <th className="py-3.5 px-3 text-center whitespace-nowrap">
                  Jml. Pengajuan
                </th>
                <th className="py-3.5 px-3 text-right whitespace-nowrap">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoadingList ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-app-primary" />
                      <span>Memuat data akun pemohon...</span>
                    </div>
                  </td>
                </tr>
              ) : pemohonList.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-xs text-slate-500"
                  >
                    Tidak ada data pemohon yang sesuai dengan kriteria pencarian
                    atau filter Anda.
                  </td>
                </tr>
              ) : (
                pemohonList.map((item, idx) => (
                  <tr
                    key={item.user_id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-3 text-center font-semibold text-slate-500 align-top">
                      {startIndex + idx + 1}
                    </td>

                    <td className="py-3.5 px-3 align-top">
                      <div className="space-y-0.5">
                        <span className="font-extrabold text-slate-900 text-[11.5px]">
                          {item.full_name}
                        </span>
                        <p className="text-[10.5px] text-slate-400 font-mono">
                          NIK: {item.nik || "-"}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-top">
                      <div className="space-y-0.5 text-[11px]">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[170px]">
                            {item.email || "-"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{item.phone || "-"}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-top max-w-[180px]">
                      <div className="flex items-start gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-app-secondary-600 shrink-0 mt-0.5" />
                        <span className="font-semibold text-slate-800 leading-snug line-clamp-2">
                          {item.organization_name || "-"}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-top whitespace-nowrap text-slate-600">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatRegisteredDate(item.registered_at)}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-top text-center whitespace-nowrap font-extrabold text-app-primary">
                      <span className="inline-block px-2 py-0.5 rounded-lg bg-app-primary-50">
                        {item.submission_count} Proposal
                      </span>
                    </td>

                    <td className="py-3.5 px-3 align-top text-right whitespace-nowrap">
                      <Link
                        href={`/dashboard/admin/data-pemohon/${item.user_id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-app-primary hover:border-app-primary text-slate-700 hover:text-white text-[11px] font-bold transition-all shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail Profil</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE & TABLET CARDS (< xl) */}
        <div className="xl:hidden divide-y divide-slate-100">
          {isLoadingList ? (
            <div className="p-10 text-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-app-primary" />
                <span>Memuat data akun pemohon...</span>
              </div>
            </div>
          ) : pemohonList.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Tidak ada data pemohon yang ditemukan.
            </div>
          ) : (
            pemohonList.map((item, idx) => (
              <div key={item.user_id} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-400">
                      #{startIndex + idx + 1}
                    </span>
                    <span className="text-xs font-extrabold text-slate-900">
                      {item.full_name}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 space-y-0.5">
                  <p className="font-mono text-slate-400">
                    NIK: {item.nik || "-"}
                  </p>
                  <p className="font-semibold text-slate-800">
                    {item.organization_name || "-"}
                  </p>
                  <p>
                    {item.email || "-"} • {item.phone || "-"}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-400">
                    Reg: {formatRegisteredDate(item.registered_at)} (
                    {item.submission_count} Proposal)
                  </span>

                  <Link
                    href={`/dashboard/admin/data-pemohon/${item.user_id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-app-primary text-slate-700 hover:text-white text-[11px] font-bold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Detail Profil</span>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* PAGINATION */}
        <div className="px-4 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5">
              <span>Tampilkan</span>
              <select
                value={pagination.rows_per_page}
                disabled={isLoadingList}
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
              pemohon
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(pagination.page - 1)}
              disabled={isLoadingList || pagination.page <= 1}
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
                disabled={isLoadingList}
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
              disabled={
                isLoadingList || pagination.page >= pagination.total_pages
              }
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
