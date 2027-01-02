import { AxiosError, AxiosRequestConfig } from 'axios';

import { api } from '@/config/http-api/http-api';
import { ROUTES } from '@/constants/routes';
import { clearLocalStorage } from '@/store/local-storage';
import { toastMessage } from '@/utils/toast-message';

type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch';

// TODO: handle Error codes and logout on 404
const handleRequest = async <TResponse, TRequest = object>(
  method: HttpMethod,
  url: string,
  data?: TRequest,
  config: AxiosRequestConfig = {},
): Promise<TResponse> => {
  try {
    const apiConfig = {
      method,
      url,
      ...config,
    };

    if(method === 'get') {
      apiConfig.params = data;
    } else {
      apiConfig.data = data;
    }

    const response = await api(apiConfig);
    if (typeof response.data?.message === 'string' && response.data.success !== false) {
      toastMessage.success(response.data.message);
    }

    return response.data;
  } catch (exception) {
    if (exception instanceof AxiosError) {
      const status = exception.response?.status || exception.status;
      const dataObject = exception.response?.data;

      let userMsg = '';
      if (status === 502 || status === 503 || status === 504) {
        userMsg = "Service temporarily unavailable. Reconnecting to server...";
        exception.message = userMsg;
      } else if (status === 500) {
        userMsg = typeof dataObject?.message === 'string' && dataObject.message !== 'Internal server error'
          ? dataObject.message
          : "Server encountered an error. Please try again shortly.";
        exception.message = userMsg;
      } else if (dataObject?.message && status !== 401) {
        userMsg = Array.isArray(dataObject.message)
          ? dataObject.message.join(' ')
          : String(dataObject.message);
      }

      if (status === 401) {
        clearLocalStorage();
        if (typeof window !== 'undefined' && window.location.pathname !== ROUTES.LOGIN.url) {
          window.location.href = ROUTES.LOGIN.url;
        }
        throw exception;
      }

      if (userMsg) {
        toastMessage.error(userMsg, {
          id: `http-${status}-${userMsg.slice(0, 24)}`,
        });
      }
      throw exception;
    } else {
      const msg = exception instanceof Error ? exception.message : 'An unexpected error occurred';
      toastMessage.error(msg);
      throw exception;
    }
  }
};

export default handleRequest;
