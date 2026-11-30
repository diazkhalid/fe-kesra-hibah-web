import API_ENDPOINT from "@/shared/global/api_endpoints";
import { handleServiceError } from "@/shared/utils/handleServiceError.util";
import axios from "axios";
import { AdminApplicantIndexParams } from "../types/pemohon.type";

export async function adminIndexPemohon(
  token: string,
  params: AdminApplicantIndexParams,
) {
  try {
    const response = await axios.get(API_ENDPOINT.ADMIN.PEMOHON.INDEX, {
      headers: { Authorization: `Bearer ${token}` },
      params,
    });
    return response;
  } catch (error) {
    console.log(error);
    return handleServiceError(error);
  }
}

export async function adminDetailPemohon(token: string, id: string) {
  try {
    const response = await axios.get(API_ENDPOINT.ADMIN.PEMOHON.DETAIL(id), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response;
  } catch (error) {
    console.log(error);
    return handleServiceError(error);
  }
}
