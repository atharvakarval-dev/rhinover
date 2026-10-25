import { ExternalToast, toast } from 'sonner';

// Keep track of recent messages to prevent rapid duplicate toast flooding
const recentMessages = new Map<string, number>();
const DEDUPE_WINDOW_MS = 2500;

function shouldShowMessage(key: string): boolean {
  const now = Date.now();
  const lastTime = recentMessages.get(key);
  if (lastTime && now - lastTime < DEDUPE_WINDOW_MS) {
    return false;
  }
  recentMessages.set(key, now);

  if (recentMessages.size > 50) {
    for (const [k, time] of recentMessages.entries()) {
      if (now - time > DEDUPE_WINDOW_MS) {
        recentMessages.delete(k);
      }
    }
  }
  return true;
}

export const toastMessage = {
  success: (message: string, data: ExternalToast = {}) => {
    if (!message || !shouldShowMessage(`success:${message}`)) return;
    toast.success(message, {
      id: data.id || `toast-s-${message.slice(0, 32)}`,
      ...data,
    });
  },

  error: (message: string, data: ExternalToast = {}) => {
    if (!message || !shouldShowMessage(`error:${message}`)) return;
    toast.error(message, {
      id: data.id || `toast-e-${message.slice(0, 32)}`,
      ...data,
    });
  },

  warning: (message: string, data: ExternalToast = {}) => {
    if (!message || !shouldShowMessage(`warning:${message}`)) return;
    toast.warning(message, {
      id: data.id || `toast-w-${message.slice(0, 32)}`,
      ...data,
    });
  },

  info: (message: string, data: ExternalToast = {}) => {
    if (!message || !shouldShowMessage(`info:${message}`)) return;
    toast.info(message, {
      id: data.id || `toast-i-${message.slice(0, 32)}`,
      ...data,
    });
  },
};