import API_ENDPOINT from "@/shared/global/api_endpoints";
import { handleServiceError } from "@/shared/utils/handleServiceError.util";
import axios from "axios";

export async function adminGetDashboard(token: string) {
  try {
    const response = await axios.get(API_ENDPOINT.ADMIN.DASHBOARD, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response;
  } catch (error) {
    console.log(error);
    return handleServiceError(error);
  }
}
