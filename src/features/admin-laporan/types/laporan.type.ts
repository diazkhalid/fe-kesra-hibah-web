import { GrantApplicationStatus } from "@/features/pemohon-pengajuan/types/pengajuan.type";

export interface GrantReportResponse {
  summary: GrantReportSummary;
  items: GrantReportItem[];
  pagination: GrantReportPagination;
}

export interface GrantReportSummary {
  total_pending_verification: number;
  total_verified: number;
  total_rejected: number;
  total_approved_amount: number;
}

export interface GrantReportItem {
  submission_id: string;
  submission_number: string;
  organization_name: string;
  applicant_name: string;
  status: GrantApplicationStatus;
  submitted_at: string;
  verified_at: string | null;
  requested_amount: number;
  verification_note: string | null;
}

export interface GrantReportPagination {
  page: number;
  rows_per_page: number;
  total: number;
  total_pages: number;
}

export interface GrantReportParams {
  fiscal_year?: number;
  status?: GrantApplicationStatus;
  page?: number;
  rows_per_page?: number;
  period_start?: string;
  period_end?: string;
  organization_name?: string;
  submission_number?: string;
}
