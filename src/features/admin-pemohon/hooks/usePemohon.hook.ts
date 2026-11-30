import { useState, useCallback } from "react";
import {
  adminIndexPemohon,
  adminDetailPemohon,
} from "../services/pemohon.service";
import {
  AdminApplicantData,
  AdminApplicantDetail,
  AdminApplicantIndexParams,
  ApplicantItem,
  ApplicantSummary,
} from "../types/pemohon.type";
import { Pagination } from "@/shared/types/option.type";

interface AdminApplicantIndexApiResponse {
  success: boolean;
  message: string;
  data: AdminApplicantData;
  pagination: Pagination;
}

interface AdminApplicantDetailApiResponse {
  success: boolean;
  message: string;
  data: AdminApplicantDetail;
}

const DEFAULT_PARAMS: AdminApplicantIndexParams = {
  search: "",
  registered_from: "",
  registered_to: "",
  page: 1,
  rows_per_page: 10,
};

export function useAdminPemohon(initialParams?: AdminApplicantIndexParams) {
  const [isLoadingList, setIsLoadingList] = useState<boolean>(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [pemohonList, setPemohonList] = useState<ApplicantItem[]>([]);
  const [summary, setSummary] = useState<ApplicantSummary>({
    total_applicants: 0,
    total_submissions: 0,
  });
  const [detailPemohon, setDetailPemohon] =
    useState<AdminApplicantDetail | null>(null);

  const [params, setParams] = useState<AdminApplicantIndexParams>({
    ...DEFAULT_PARAMS,
    ...initialParams,
  });

  const [pagination, setPagination] = useState<Pagination>({
    limit: initialParams?.rows_per_page ?? 10,
    rows_per_page: initialParams?.rows_per_page ?? 10,
    page: initialParams?.page ?? 1,
    total: 0,
    total_pages: 1,
  });

  const clearError = () => setError(null);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access-token");
  };

  // Bersihkan parameter kosong sebelum dikirim ke endpoint index
  const buildCleanParams = (
    rawParams: AdminApplicantIndexParams,
  ): AdminApplicantIndexParams => {
    const cleaned: AdminApplicantIndexParams = {};

    if (rawParams.search?.trim()) {
      cleaned.search = rawParams.search.trim();
    }
    if (rawParams.registered_from) {
      cleaned.registered_from = rawParams.registered_from;
    }
    if (rawParams.registered_to) {
      cleaned.registered_to = rawParams.registered_to;
    }
    if (rawParams.page) {
      cleaned.page = rawParams.page;
    }
    if (rawParams.rows_per_page) {
      cleaned.rows_per_page = rawParams.rows_per_page;
    }

    return cleaned;
  };

  // 1. INDEX: Ambil daftar pemohon + summary + pagination
  const fetchPemohonList = useCallback(
    async (overrideParams?: AdminApplicantIndexParams) => {
      const token = getToken();
      if (!token) {
        setError("Sesi login tidak ditemukan, silakan login kembali.");
        return [];
      }

      const activeParams = overrideParams ?? params;
      const cleanedParams = buildCleanParams(activeParams);

      setIsLoadingList(true);
      setError(null);

      try {
        const result = await adminIndexPemohon(token, cleanedParams);

        if (result.status !== 200 || !("data" in result)) {
          if (
            result.status >= 400 &&
            result.status <= 499 &&
            "message" in result
          ) {
            setError(String(result.message));
            return [];
          }
          setError("Gagal memuat daftar pemohon, silakan coba lagi!");
          return [];
        }

        clearError();

        const responseBody = result.data as AdminApplicantIndexApiResponse;
        const items = Array.isArray(responseBody?.data?.items)
          ? responseBody.data.items
          : [];

        setPemohonList(items);

        if (responseBody?.data?.summary) {
          setSummary({
            total_applicants: responseBody.data.summary.total_applicants ?? 0,
            total_submissions: responseBody.data.summary.total_submissions ?? 0,
          });
        }

        if (responseBody?.pagination) {
          setPagination({
            limit: responseBody.pagination.limit,
            rows_per_page: responseBody.pagination.rows_per_page,
            page: responseBody.pagination.page,
            total: responseBody.pagination.total,
            total_pages: Math.max(1, responseBody.pagination.total_pages),
          });
        }

        return items;
      } finally {
        setIsLoadingList(false);
      }
    },
    [params],
  );

  // 2. DETAIL: Ambil detail pemohon berdasarkan user_id / id
  const fetchDetailPemohon = useCallback(async (id: string) => {
    const token = getToken();
    if (!token) {
      setError("Sesi login tidak ditemukan, silakan login kembali.");
      return null;
    }

    if (!id) {
      setError("ID pemohon tidak valid.");
      return null;
    }

    setIsLoadingDetail(true);
    setError(null);

    try {
      const result = await adminDetailPemohon(token, id);

      if (result.status !== 200 || !("data" in result)) {
        if (
          result.status >= 400 &&
          result.status <= 499 &&
          "message" in result
        ) {
          setError(String(result.message));
          setDetailPemohon(null);
          return null;
        }
        setError("Gagal memuat detail pemohon, silakan coba lagi!");
        setDetailPemohon(null);
        return null;
      }

      clearError();

      const responseBody = result.data as AdminApplicantDetailApiResponse;
      const detailData = responseBody?.data ?? null;

      setDetailPemohon(detailData);
      return detailData;
    } finally {
      setIsLoadingDetail(false);
    }
  }, []);

  // Helper Filter & Pagination
  const updateFilters = useCallback(
    (newFilters: Partial<AdminApplicantIndexParams>) => {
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
    // Index, Summary, Filter & Pagination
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

    // Detail
    detailPemohon,
    isLoadingDetail,
    fetchDetailPemohon,

    // Error handling
    error,
    clearError,
  };
}
