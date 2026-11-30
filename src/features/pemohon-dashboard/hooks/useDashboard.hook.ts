import { useState, useCallback } from "react";
import { pemohonGetDashboard } from "../services/dashboard.service";
import {
  ApplicantDashboardResponse,
  ApplicantSubmissionSummary,
  RecentSubmission,
} from "../types/dashboard.type";

interface ApplicantDashboardApiResponse {
  success: boolean;
  message: string;
  data: ApplicantDashboardResponse;
}

const DEFAULT_SUMMARY: ApplicantSubmissionSummary = {
  total_submissions: 0,
  draft: 0,
  pending_verification: 0,
  verified: 0,
  rejected: 0,
};

export function usePemohonDashboard() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [dashboardData, setDashboardData] =
    useState<ApplicantDashboardResponse | null>(null);
  const [applicantName, setApplicantName] = useState<string>("");
  const [summary, setSummary] =
    useState<ApplicantSubmissionSummary>(DEFAULT_SUMMARY);
  const [recentSubmissions, setRecentSubmissions] = useState<
    RecentSubmission[]
  >([]);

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
      const result = await pemohonGetDashboard(token);

      if (result.status !== 200 || !("data" in result)) {
        if (
          result.status >= 400 &&
          result.status <= 499 &&
          "message" in result
        ) {
          setError(String(result.message));
          return null;
        }
        setError("Gagal memuat data dashboard pemohon, silakan coba lagi!");
        return null;
      }

      clearError();

      const responseBody = result.data as ApplicantDashboardApiResponse;
      const payload = responseBody?.data ?? null;

      if (payload) {
        setDashboardData(payload);
        setApplicantName(payload.applicant_name ?? "");
        setSummary({
          total_submissions: payload.summary?.total_submissions ?? 0,
          draft: payload.summary?.draft ?? 0,
          pending_verification: payload.summary?.pending_verification ?? 0,
          verified: payload.summary?.verified ?? 0,
          rejected: payload.summary?.rejected ?? 0,
        });
        setRecentSubmissions(
          Array.isArray(payload.recent_submissions)
            ? payload.recent_submissions
            : [],
        );
      }

      return payload;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    dashboardData,
    applicantName,
    summary,
    recentSubmissions,
    isLoading,
    fetchDashboard,
    error,
    clearError,
  };
}
