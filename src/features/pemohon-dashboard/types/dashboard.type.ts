export interface ApplicantDashboardResponse {
  applicant_name: string;
  summary: ApplicantSubmissionSummary;
  recent_submissions: RecentSubmission[];
}

export interface ApplicantSubmissionSummary {
  total_submissions: number;
  draft: number;
  pending_verification: number;
  verified: number;
  rejected: number;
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
