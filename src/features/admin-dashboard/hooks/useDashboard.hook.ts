import { useState, useCallback } from "react";
import { adminGetDashboard } from "../services/dashboard.service";
import {
  ApplicantStatisticsResponse,
  ApplicantStatisticsSummary,
  MonthlySubmission,
  RecentPagination,
  RecentSubmission,
  StatusDistribution,
  YearlyTrend,
} from "../types/dashboard.type";

interface AdminDashboardApiResponse {
  success: boolean;
  message: string;
  data: ApplicantStatisticsResponse;
}

const DEFAULT_SUMMARY: ApplicantStatisticsSummary = {
  total_submissions: 0,
  pending_verification: 0,
  verified: 0,
  rejected: 0,
  pending_percentage: 0,
  verified_percentage: 0,
  rejected_percentage: 0,
};

const DEFAULT_PAGINATION: RecentPagination = {
  page: 1,
  rows_per_page: 10,
  total: 0,
  total_pages: 1,
};

export function useAdminDashboard() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [dashboardData, setDashboardData] =
    useState<ApplicantStatisticsResponse | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear(),
  );
  const [summary, setSummary] =
    useState<ApplicantStatisticsSummary>(DEFAULT_SUMMARY);
  const [monthlySubmissions, setMonthlySubmissions] = useState<
    MonthlySubmission[]
  >([]);
  const [statusDistribution, setStatusDistribution] = useState<
    StatusDistribution[]
  >([]);
  const [yearlyTrend, setYearlyTrend] = useState<YearlyTrend[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<
    RecentSubmission[]
  >([]);
  const [recentPagination, setRecentPagination] =
    useState<RecentPagination>(DEFAULT_PAGINATION);

  const clearError = () => setError(null);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access-token");
  };

  const fetchDashboard = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setError("Sesi login tidak ditemukan, silakan login kembali.");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await adminGetDashboard(token);

      if (result.status !== 200 || !("data" in result)) {
        if (
          result.status >= 400 &&
          result.status <= 499 &&
          "message" in result
        ) {
          setError(String(result.message));
          return null;
        }
        setError("Gagal memuat data dashboard admin, silakan coba lagi!");
        return null;
      }

      clearError();

      const responseBody = result.data as AdminDashboardApiResponse;
      const payload = responseBody?.data ?? null;

      if (payload) {
        setDashboardData(payload);

        if (payload.selected_year) {
          setSelectedYear(payload.selected_year);
        }

        setSummary({
          total_submissions: payload.summary?.total_submissions ?? 0,
          pending_verification: payload.summary?.pending_verification ?? 0,
          verified: payload.summary?.verified ?? 0,
          rejected: payload.summary?.rejected ?? 0,
          pending_percentage: payload.summary?.pending_percentage ?? 0,
          verified_percentage: payload.summary?.verified_percentage ?? 0,
          rejected_percentage: payload.summary?.rejected_percentage ?? 0,
        });

        setMonthlySubmissions(
          Array.isArray(payload.monthly_submissions)
            ? payload.monthly_submissions
            : [],
        );

        setStatusDistribution(
          Array.isArray(payload.status_distribution)
            ? payload.status_distribution
            : [],
        );

        setYearlyTrend(
          Array.isArray(payload.yearly_trend) ? payload.yearly_trend : [],
        );

        setRecentSubmissions(
          Array.isArray(payload.recent_submissions)
            ? payload.recent_submissions
            : [],
        );

        if (payload.recent_pagination) {
          setRecentPagination({
            page: payload.recent_pagination.page,
            rows_per_page: payload.recent_pagination.rows_per_page,
            total: payload.recent_pagination.total,
            total_pages: Math.max(1, payload.recent_pagination.total_pages),
          });
        }
      }

      return payload;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    dashboardData,
    selectedYear,
    setSelectedYear,
    summary,
    monthlySubmissions,
    statusDistribution,
    yearlyTrend,
    recentSubmissions,
    recentPagination,
    isLoading,
    fetchDashboard,
    error,
    clearError,
  };
}
