import { ExternalToast, toast } from 'sonner';

export const toastMessage = {
  success: (message: string, data: ExternalToast = {}) => {
    toast.success(message, data);
  },
  
  error: (message: string, data: ExternalToast = {}) => {
    toast.error(message, data);
  },
};