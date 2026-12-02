"use client";

import { useState, useEffect, useCallback } from "react";
import { publicLandingStats } from "../services/landing-stats.service";
import { DashboardStatistics } from "../types/landing-stats.type";

export function usePublicLanding() {
  const [landingStats, setLandingStats] = useState<DashboardStatistics | null>(
    null,
  );
  const [isLoadingLandingStats, setIsLoadingLandingStats] =
    useState<boolean>(true);
  const [landingStatsError, setLandingStatsError] = useState<string | null>(
    null,
  );

  const fetchLandingStats = useCallback(async () => {
    setIsLoadingLandingStats(true);
    setLandingStatsError(null);

    try {
      const response = await publicLandingStats();
      const responseData = response?.data;

      if (response && response.status >= 200 && response.status < 300) {
        const statsPayload: DashboardStatistics | null =
          responseData?.data ?? responseData ?? null;
        setLandingStats(statsPayload);
      } else {
        setLandingStatsError(
          responseData?.message || "Gagal memuat statistik halaman utama.",
        );
      }
    } catch {
      setLandingStatsError("Terjadi kesalahan saat memuat statistik publik.");
    } finally {
      setIsLoadingLandingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchLandingStats();
  }, [fetchLandingStats]);

  return {
    landingStats,
    isLoadingLandingStats,
    landingStatsError,
    fetchLandingStats,
  };
}
