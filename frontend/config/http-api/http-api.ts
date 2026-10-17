import axios from "axios";

import { getAuthToken } from "@/store/local-storage";

const getBaseURL = (): string => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl && envUrl.trim() !== "" && envUrl !== "undefined") {
    return `${envUrl.replace(/\/+$/, "")}/api/`;
  }
  return "/api/";
};

const baseURL = getBaseURL();
// const baseURL = 'https://440f6b8e-4d3e-45e7-85ab-d098f7b5803d.mock.pstmn.io';

export const apiPlain = axios.create({
  baseURL,
  timeout: 30000,
});

export const api = axios.create({
  baseURL,
  timeout: 30000,
  paramsSerializer: {
    indexes: null
  }
});

api.interceptors.request.use(
  async (config) => {
    const access = getAuthToken();
    if (access) {
      config.headers.Authorization = `Bearer ${access}`;
    }
    return config;
  },
);

// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     // const originalRequest = error.config;

//     if (
//       error.response?.status === 401
//     ) {
//         clearAllTokens();
//         window.location.href = ROUTES.LOGIN.url;
//     }

//     return Promise.reject(error);
//   }
// );
