import { SESSION_KEY } from './constants';

export const getOrCreateSession = () => {
  let id = localStorage.getItem(SESSION_KEY);

  if (!id) {
    id = 'sess_' + Math.random().toString(36).slice(2) + Date.now();
    localStorage.setItem(SESSION_KEY, id);
  }

  return id;
};

export const getContext = () => ({
  url: window.location.href,
  referrer: document.referrer || null,
  userAgent: navigator.userAgent,
  timestamp: Math.floor(Date.now() / 1000),
});
