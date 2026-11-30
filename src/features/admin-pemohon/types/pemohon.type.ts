export interface AdminApplicantData {
  items: ApplicantItem[];
  summary: ApplicantSummary;
}

export interface AdminApplicantIndexParams {
  search?: string;
  registered_from?: string;
  registered_to?: string;
  page?: number;
  rows_per_page?: number;
}

export interface ApplicantItem {
  user_id: string;
  full_name: string;
  nik: string;
  email: string;
  phone: string;
  organization_name: string;
  registered_at: string;
  submission_count: number;
}

export interface ApplicantSummary {
  total_applicants: number;
  total_submissions: number;
}

export interface AdminApplicantDetail {
  user_id: string;
  full_name: string;
  nik: string;
  email: string;
  phone: string;
  organization_name: string;
  registered_at: string;
  submission_count: number;
  total_requested_amount: number;
  birth_place: string;
  birth_date: string;
  gender: string;
  address: string;
  profile_photo_url: string;
  organization: ApplicantOrganization;
}

export interface ApplicantOrganization {
  id: string;
  owner_user_id: string;
  name: string;
  organization_type: string;
  deed_number: string;
  established_on: string;
  registration_number: string;
  address: string;
  chair_name: string;
  chair_phone: string;
  secretary_name: string;
  treasurer_name: string;
  created_at: string;
  updated_at: string;
}
