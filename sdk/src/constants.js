export const SESSION_KEY = 'magnet_session';

export const API_ENDPOINTS = {
  config: '/sdk/config',
  deals: '/sdk/deals',
};

export const DEFAULT_FLOW = [
  { key: 'firstName', label: 'What is your name?', type: 'text', required: true },
  { key: 'email', label: 'What is your email?', type: 'email', required: true },
  { key: 'phone', label: 'What is your phone number?', type: 'tel', required: false },
  { key: 'requirement', label: 'How can we help you?', type: 'textarea', required: false },
];
