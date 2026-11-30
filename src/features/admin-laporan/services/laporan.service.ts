import API_ENDPOINT from "@/shared/global/api_endpoints";
import { handleServiceError } from "@/shared/utils/handleServiceError.util";
import axios from "axios";
import { GrantReportParams } from "../types/laporan.type";

export async function adminIndexLaporan(
  token: string,
  params: GrantReportParams,
) {
  try {
    const response = await axios.get(API_ENDPOINT.ADMIN.LAPORAN.GET, {
      headers: { Authorization: `Bearer ${token}` },
      params,
    });
    return response;
  } catch (error) {
    console.log(error);
    return handleServiceError(error);
  }
}
