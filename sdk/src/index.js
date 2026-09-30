import { DEFAULT_FLOW } from './constants';
import { injectStyles } from './styles';
import { fetchConfigService } from './services';
import { buildWidget } from './widget';
import { createLauncher } from './launcher';

const DEFAULT_BASE_URL = 'http://localhost:3000';

let isInitialized = false;

const resolveFlow = async (apiKey, baseUrl) => {
  try {
    const { flow } = await fetchConfigService(apiKey, baseUrl);
    return flow;
  } catch (err) {
    console.error('[MagnetSDK] Config fetch failed. Using default.', err);
    return DEFAULT_FLOW;
  }
};

const init = async ({ apiKey, baseUrl = DEFAULT_BASE_URL, branding = {} } = {}) => {
  if (isInitialized) {
    console.warn('[MagnetSDK] Already initialized.');
    return;
  }

  if (!apiKey) {
    console.error('[MagnetSDK] apiKey is required.');
    return;
  }

  isInitialized = true;

  try {
    injectStyles(branding);

    const flow = await resolveFlow(apiKey, baseUrl);

    const widget = buildWidget(flow, apiKey, baseUrl, branding);
    const launcher = createLauncher(widget);

    document.body.append(widget, launcher);

    console.log('[MagnetSDK] Initialized.');
  } catch (err) {
    isInitialized = false;
    console.error('[MagnetSDK] Init failed:', err);
  }
};

window.MagnetSDK = { init };