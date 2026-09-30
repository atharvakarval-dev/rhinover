import { AxiosError, AxiosRequestConfig } from 'axios';
import { toast } from 'sonner';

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
    if(!!response.data.message) {
      toastMessage.success(response.data.message);
    }

    return response.data;
  } catch (exception) {
    if (exception instanceof AxiosError) {
      const dataObject = exception.response?.data;
      if(!!dataObject?.message) {
        toastMessage.error(dataObject?.message);
      }
      if (exception?.status === 401) {
        clearLocalStorage();
        if (window.location.pathname !== ROUTES.LOGIN.url) {
          window.location.href = ROUTES.LOGIN.url;
        }
      }
      throw exception;
    } else {
      toast.error(exception instanceof Error ? exception.message : 'Unknown error occurred');
      throw exception;
    }
  }
};

export default handleRequest;
