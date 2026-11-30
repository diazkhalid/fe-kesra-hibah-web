import { useState, useCallback } from "react";
import { adminIndexLaporan } from "../services/laporan.service";
import {
  GrantReportItem,
  GrantReportPagination,
  GrantReportParams,
  GrantReportResponse,
  GrantReportSummary,
} from "../types/laporan.type";

interface GrantReportApiResponse {
  success: boolean;
  message: string;
  data: GrantReportResponse;
}

const DEFAULT_PARAMS: GrantReportParams = {
  fiscal_year: undefined,
  status: undefined,
  page: 1,
  rows_per_page: 10,
  period_start: "",
  period_end: "",
  organization_name: "",
  submission_number: "",
};

export function useAdminLaporan(initialParams?: GrantReportParams) {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [laporanList, setLaporanList] = useState<GrantReportItem[]>([]);
  const [summary, setSummary] = useState<GrantReportSummary>({
    total_pending_verification: 0,
    total_verified: 0,
    total_rejected: 0,
    total_approved_amount: 0,
  });

  const [params, setParams] = useState<GrantReportParams>({
    ...DEFAULT_PARAMS,
    ...initialParams,
  });

  const [pagination, setPagination] = useState<GrantReportPagination>({
    page: initialParams?.page ?? 1,
    rows_per_page: initialParams?.rows_per_page ?? 10,
    total: 0,
    total_pages: 1,
  });

  const clearError = () => setError(null);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access-token");
  };

  // Bersihkan parameter kosong sebelum dikirim ke endpoint laporan
  const buildCleanParams = (
    rawParams: GrantReportParams,
  ): GrantReportParams => {
    const cleaned: GrantReportParams = {};

    if (rawParams.fiscal_year) cleaned.fiscal_year = rawParams.fiscal_year;
    if (rawParams.status) cleaned.status = rawParams.status;
    if (rawParams.page) cleaned.page = rawParams.page;
    if (rawParams.rows_per_page) {
      cleaned.rows_per_page = rawParams.rows_per_page;
    }
    if (rawParams.period_start) cleaned.period_start = rawParams.period_start;
    if (rawParams.period_end) cleaned.period_end = rawParams.period_end;
    if (rawParams.organization_name?.trim()) {
      cleaned.organization_name = rawParams.organization_name.trim();
    }
    if (rawParams.submission_number?.trim()) {
      cleaned.submission_number = rawParams.submission_number.trim();
    }

    return cleaned;
  };

  // Ambil daftar laporan hibah + summary + pagination dari result.data.data
  const fetchLaporan = useCallback(
    async (overrideParams?: GrantReportParams) => {
      const token = getToken();
      if (!token) {
        setError("Sesi login tidak ditemukan, silakan login kembali.");
        return [];
      }

      const activeParams = overrideParams ?? params;
      const cleanedParams = buildCleanParams(activeParams);

      setIsLoading(true);
      setError(null);

      try {
        const result = await adminIndexLaporan(token, cleanedParams);

        if (result.status !== 200 || !("data" in result)) {
          if (
            result.status >= 400 &&
            result.status <= 499 &&
            "message" in result
          ) {
            setError(String(result.message));
            return [];
          }
          setError("Gagal memuat data laporan hibah, silakan coba lagi!");
          return [];
        }

        clearError();

        const responseBody = result.data as GrantReportApiResponse;
        const reportData = responseBody?.data;
        const items = Array.isArray(reportData?.items) ? reportData.items : [];

        setLaporanList(items);

        if (reportData?.summary) {
          setSummary({
            total_pending_verification:
              reportData.summary.total_pending_verification ?? 0,
            total_verified: reportData.summary.total_verified ?? 0,
            total_rejected: reportData.summary.total_rejected ?? 0,
            total_approved_amount:
              reportData.summary.total_approved_amount ?? 0,
          });
        }

        if (reportData?.pagination) {
          setPagination({
            page: reportData.pagination.page,
            rows_per_page: reportData.pagination.rows_per_page,
            total: reportData.pagination.total,
            total_pages: Math.max(1, reportData.pagination.total_pages),
          });
        }

        return items;
      } finally {
        setIsLoading(false);
      }
    },
    [params],
  );

  // Helper Filter & Pagination
  const updateFilters = useCallback(
    (newFilters: Partial<GrantReportParams>) => {
      setParams((prev) => ({
        ...prev,
        ...newFilters,
        page: 1,
      }));
    },
    [],
  );

  const setPage = useCallback((page: number) => {
    setParams((prev) => ({
      ...prev,
      page: Math.max(1, page),
    }));
  }, []);

  const setRowsPerPage = useCallback((rows_per_page: number) => {
    setParams((prev) => ({
      ...prev,
      rows_per_page,
      page: 1,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setParams({
      ...DEFAULT_PARAMS,
      ...initialParams,
      page: 1,
    });
  }, [initialParams]);

  return {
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
    error,
    clearError,
  };
}
