import { useState, useCallback } from "react";
import {
  pemohonGetOrganization,
  pemohonUpsertOrganization,
} from "../services/organization.service";
import {
  PemohonOrganizationData,
  PemohonUpsertOrganizationDto,
} from "../types/organization.type";
import { useToast } from "@/shared/contexts/ToastContext";

interface OrganizationApiResponse {
  success?: boolean;
  message?: string;
  data?: PemohonOrganizationData | null;
}

export function usePemohonOrganization() {
  const [organization, setOrganization] =
    useState<PemohonOrganizationData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { addToast } = useToast();

  const clearError = () => setError(null);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access-token");
  };

  const fetchOrganization = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setError("Sesi login tidak ditemukan, silakan login kembali.");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await pemohonGetOrganization(token);

      if (result.status !== 200 || !("data" in result)) {
        if (result.status === 404) {
          setOrganization(null);
          return null;
        }

        if (
          result.status >= 400 &&
          result.status <= 499 &&
          "message" in result
        ) {
          setError(String(result.message));
          return null;
        }

        setError("Gagal memuat data lembaga, silakan coba lagi!");
        return null;
      }

      clearError();
      const body = result.data as
        | OrganizationApiResponse
        | PemohonOrganizationData;
      const orgData: PemohonOrganizationData | null =
        body && typeof body === "object" && "data" in body
          ? (body.data ?? null)
          : ((body as PemohonOrganizationData) ?? null);

      setOrganization(orgData);
      return orgData;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const upsertOrganization = async (payload: PemohonUpsertOrganizationDto) => {
    const token = getToken();
    if (!token) {
      setError("Sesi login tidak ditemukan, silakan login kembali.");
      return false;
    }

    setIsSaving(true);
    setError(null);

    try {
      const result = await pemohonUpsertOrganization(token, payload);

      if (result.status !== 200 && result.status !== 201) {
        if (
          result.status >= 400 &&
          result.status <= 499 &&
          "message" in result
        ) {
          setError(String(result.message));
          return false;
        }
        setError("Gagal menyimpan data lembaga, silakan coba lagi!");
        return false;
      }

      clearError();
      addToast("Data lembaga berhasil disimpan!", "success");

      if ("data" in result) {
        const body = result.data as
          | OrganizationApiResponse
          | PemohonOrganizationData;
        const savedData: PemohonOrganizationData | null =
          body && typeof body === "object" && "data" in body
            ? (body.data ?? null)
            : ((body as PemohonOrganizationData) ?? null);

        if (savedData && typeof savedData === "object" && "id" in savedData) {
          setOrganization(savedData);
          return true;
        }
      }

      await fetchOrganization();
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    organization,
    isLoading,
    isSaving,
    error,
    clearError,
    fetchOrganization,
    upsertOrganization,
  };
}
