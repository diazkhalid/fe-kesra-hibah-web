export interface ApplicantStatisticsResponse {
  selected_year: number;
  summary: ApplicantStatisticsSummary;
  monthly_submissions: MonthlySubmission[];
  status_distribution: StatusDistribution[];
  yearly_trend: YearlyTrend[];
  recent_submissions: RecentSubmission[];
  recent_pagination: RecentPagination;
}

export interface ApplicantStatisticsSummary {
  total_submissions: number;
  pending_verification: number;
  verified: number;
  rejected: number;
  pending_percentage: number;
  verified_percentage: number;
  rejected_percentage: number;
}

export interface MonthlySubmission {
  month: number;
  total: number;
  verified: number;
  rejected: number;
}

export interface StatusDistribution {
  status: "menunggu_verifikasi" | "terverifikasi" | "ditolak";
  count: number;
}

export interface YearlyTrend {
  year: number;
  total: number;
  verified: number;
}

export interface RecentSubmission {
  id: string;
  submission_number: string;
  organization_name: string;
  submitted_at: string;
  activity_name: string;
  requested_amount: number;
  status: "ditolak" | "terverifikasi" | "menunggu_verifikasi";
}

export interface RecentPagination {
  page: number;
  rows_per_page: number;
  total: number;
  total_pages: number;
}
