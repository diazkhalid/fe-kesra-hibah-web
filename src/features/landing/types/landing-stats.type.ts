export interface DashboardStatistics {
  tahunAnggaran: number;
  statistik: StatisticItem[];
  pengajuanPerBulan: MonthlySubmission[];
}

export interface StatisticItem {
  id: "total" | "menunggu_verifikasi" | "terverifikasi" | "bulan_ini";
  label: string;
  value: number;
  description: string;
  badgeText: string;
}

export interface MonthlySubmission {
  month: number;
  total: number;
}
