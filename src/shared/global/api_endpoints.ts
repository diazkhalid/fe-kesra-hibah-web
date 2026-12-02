import APP_CONFIG from "./app_config";

const baseUrl = APP_CONFIG.API_BASE_URL;
const API_ENDPOINT = {
  AUTH: {
    REGISTER: `${baseUrl}/auth/register`,
    LOGIN: `${baseUrl}/auth/login`,
    VERIFY_EMAIL: `${baseUrl}/auth/verify-email`,
    ME: `${baseUrl}/auth/me`,
  },
  OPTION: {
    DOCUMENT: {
      INDEX: `${baseUrl}/option/document-types`,
    },
  },
  PEMOHON: {
    DASHBOARD: `${baseUrl}/pemohon/dashboard`,
    PROFILE: {
      GET_BY_AUTH: `${baseUrl}/pemohon/profile`,
      UPDATE: `${baseUrl}/pemohon/profile`,
      PROFILE_PHOTO: `${baseUrl}/pemohon/profile/photo`,
    },
    ORGANIZATION: {
      GET_BY_AUTH: `${baseUrl}/pemohon/organization`,
      UPSERT: `${baseUrl}/pemohon/organization`,
    },
    PENGAJUAN: {
      UPSERT: `${baseUrl}/pemohon/submissions`,
      DETAIL: (id: string) => `${baseUrl}/pemohon/submissions/${id}`,
      HISTORY: `${baseUrl}/pemohon/submissions`,
    },
  },
  ADMIN: {
    DASHBOARD: `${baseUrl}/admin/dashboard`,
    PENGAJUAN: {
      INDEX: `${baseUrl}/admin/submissions`,
      DETAIL: (id: string) => `${baseUrl}/admin/submissions/${id}`,
      VERIFICATION: (id: string) =>
        `${baseUrl}/admin/submissions/${id}/verification`,
    },
    PEMOHON: {
      INDEX: `${baseUrl}/admin/pemohon`,
      DETAIL: (id: string) => `${baseUrl}/admin/pemohon/${id}`,
    },
    LAPORAN: {
      GET: `${baseUrl}/admin/reports/verification`,
    },
  },
  LANDING: {
    STATS: `${baseUrl}/public/dashboard`,
  },
};

export default API_ENDPOINT;
