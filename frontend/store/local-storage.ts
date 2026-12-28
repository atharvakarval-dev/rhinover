import { AUTH_TOKEN, ORGANISATION_DETAIL, SELECTED_PIPELINE } from '@/constants/local-storage';

export const setAuthToken = (token: string) => {
  localStorage.setItem(AUTH_TOKEN, token);
};

export const getAuthToken = (): string | null =>
  localStorage.getItem(AUTH_TOKEN);

export const clearAuthToken = (): void => {
  localStorage.removeItem(AUTH_TOKEN);
};

export const clearLocalStorage = (): void => {
  localStorage.clear();
};

export interface OrganizationDetail {
  id: number;
  name: string;
}

export const setOrganisationDetail = (detail: OrganizationDetail | null) => {
  if (detail) {
    localStorage.setItem(ORGANISATION_DETAIL, JSON.stringify(detail));
  } else {
    localStorage.removeItem(ORGANISATION_DETAIL);
  }
};

export const getOrganisationDetail = (): OrganizationDetail | null => {
  const storedDetail = localStorage.getItem(ORGANISATION_DETAIL);
  if (storedDetail) {
    try {
      return JSON.parse(storedDetail);
    } catch {
      return null;
    }
  }
  return null;
}

export const clearOrganisationDetail = (): void => {
  localStorage.removeItem(ORGANISATION_DETAIL);
};

export const clearAllTokens = (): void => {
  localStorage.clear();
};

export const storePipeline = (pipeline: { label: string, value: number }) => {
  localStorage.setItem(SELECTED_PIPELINE, JSON.stringify(pipeline));
}

export const getStoredPipeline = () => {
  try {
    const pipeline = localStorage.getItem(SELECTED_PIPELINE);
    const parsed = pipeline ? JSON.parse(pipeline) : null;
    return typeof parsed?.value === "number" ? parsed : null;
  } catch {
    return null;
  }
}
