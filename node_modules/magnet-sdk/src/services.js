import { API_ENDPOINTS } from './constants.js';

const buildUrl = (baseUrl, endpoint) => `${baseUrl}${endpoint}`;

const buildHeaders = (apiKey, extra = {}) => ({
  'x-api-key': apiKey,
  ...extra,
});

const handleResponse = async (response) => {
  if (response.ok) return response.json();

  let error = {};
  try {
    error = await response.json();
  } catch (_) {}

  throw new Error(error?.message || `Request failed: ${response.status}`);
};

const request = async (url, options) => {
  const response = await fetch(url, options);
  return handleResponse(response);
};

export const fetchConfigService = (apiKey, baseUrl) =>
  request(
    buildUrl(baseUrl, API_ENDPOINTS.config),
    {
      headers: buildHeaders(apiKey),
    }
  );

export const submitDealService = (payload, apiKey, baseUrl) =>
  request(
    buildUrl(baseUrl, API_ENDPOINTS.deals),
    {
      method: 'POST',
      headers: buildHeaders(apiKey, {
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify(payload),
    }
  );