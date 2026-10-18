/**
 * Rhinover Pre-Conversion Web Journey Tracker
 * Ultra-lightweight, zero-dependency, fail-safe tracking script (<3KB minified).
 * Uses first-party cookies/localStorage, respects consent, tracks UTMs, dwell times,
 * and passes visitorId to MagnetSDK forms without browser fingerprinting.
 */
export function getTrackerScriptSource(defaultEndpoint = '/sdk/events'): string {
  return `(function(window, document) {
  'use strict';
  if (window.__RhinoverTrackerLoaded) return;
  window.__RhinoverTrackerLoaded = true;

  var COOKIE_VID = '_rhinover_vid';
  var COOKIE_SID = '_rhinover_sid';
  var OPT_OUT_KEY = 'rhinover_opt_out';
  var BATCH_LIMIT = 20;

  var currentScript = document.currentScript || (function() {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].src && scripts[i].src.indexOf('tracker.js') !== -1) {
        return scripts[i];
      }
    }
    return null;
  })();

  var scriptApiKey = '';
  var scriptEndpoint = '${defaultEndpoint}';

  if (currentScript) {
    scriptApiKey = currentScript.getAttribute('data-api-key') || '';
    if (!scriptApiKey && currentScript.src) {
      var match = currentScript.src.match(/[?&](?:key|apiKey)=([^&#]+)/);
      if (match) scriptApiKey = decodeURIComponent(match[1]);
    }
    var endpointAttr = currentScript.getAttribute('data-endpoint');
    if (endpointAttr) scriptEndpoint = endpointAttr;
  }

  function safeStorageGet(key) {
    try { return window.localStorage ? window.localStorage.getItem(key) : null; } catch(e) { return null; }
  }
  function safeStorageSet(key, val) {
    try { if (window.localStorage) window.localStorage.setItem(key, val); } catch(e) {}
  }
  function safeCookieGet(name) {
    try {
      var match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[1]) : null;
    } catch(e) { return null; }
  }
  function safeCookieSet(name, val, days) {
    try {
      var expires = '';
      if (days) {
        var d = new Date();
        d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = '; expires=' + d.toUTCString();
      }
      var secure = (window.location && window.location.protocol === 'https:') ? '; secure' : '';
      document.cookie = name + '=' + encodeURIComponent(val) + expires + '; path=/; samesite=lax' + secure;
    } catch(e) {}
  }

  function generateId() {
    if (window.crypto && window.crypto.randomUUID) {
      return window.crypto.randomUUID().replace(/-/g, '');
    }
    return 'rv_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
  }

  function isOptedOut() {
    if (safeStorageGet(OPT_OUT_KEY) === 'true') return true;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return true;
    return false;
  }

  var visitorId = safeStorageGet(COOKIE_VID) || safeCookieGet(COOKIE_VID);
  if (!visitorId) {
    visitorId = generateId();
    safeStorageSet(COOKIE_VID, visitorId);
    safeCookieSet(COOKIE_VID, visitorId, 365);
  }

  var sessionId = safeStorageGet(COOKIE_SID) || safeCookieGet(COOKIE_SID);
  if (!sessionId) {
    sessionId = generateId();
    safeStorageSet(COOKIE_SID, sessionId);
    safeCookieSet(COOKIE_SID, sessionId, 1);
  }

  function getUtmParams() {
    var search = window.location.search || '';
    var params = {};
    if (!search) return params;
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var m = search.match(new RegExp('[?&]' + k + '=([^&#]*)'));
      if (m) params[k] = decodeURIComponent(m[1].replace(/\\+/g, ' ')).slice(0, 128);
    }
    return params;
  }

  var firstTouch = null;
  try {
    var storedFirst = safeStorageGet('_rhinover_ft');
    if (storedFirst) {
      firstTouch = JSON.parse(storedFirst);
    } else {
      var currentUtm = getUtmParams();
      firstTouch = {
        referrer: (document.referrer || '').slice(0, 512),
        landing: window.location.pathname.slice(0, 512),
        utmSource: currentUtm.utm_source || null,
        utmMedium: currentUtm.utm_medium || null,
        utmCampaign: currentUtm.utm_campaign || null,
        at: Date.now()
      };
      safeStorageSet('_rhinover_ft', JSON.stringify(firstTouch));
    }
  } catch(e) {}

  var queue = [];
  var flushTimer = null;
  var pageStartTime = Date.now();
  var currentPagePath = window.location.pathname;

  function sendBatch(events) {
    if (!events || events.length === 0 || isOptedOut()) return;
    var apiKey = scriptApiKey || (window.RhinoverTrackerConfig && window.RhinoverTrackerConfig.apiKey) || '';
    if (!apiKey) return;

    var payload = JSON.stringify({
      visitorId: visitorId,
      sessionId: sessionId,
      events: events,
      firstTouch: firstTouch
    });

    var url = scriptEndpoint;
    if (url.indexOf('?') === -1) {
      url += '?key=' + encodeURIComponent(apiKey);
    } else {
      url += '&key=' + encodeURIComponent(apiKey);
    }

    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: 'application/json' });
        if (navigator.sendBeacon(url, blob)) return;
      }
    } catch(e) {}

    try {
      if (window.fetch) {
        window.fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey
          },
          body: payload,
          keepalive: true,
          mode: 'cors'
        }).catch(function() {});
      }
    } catch(e) {}
  }

  function flush() {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    if (queue.length === 0) return;
    var batch = queue.splice(0, BATCH_LIMIT);
    sendBatch(batch);
  }

  function scheduleFlush() {
    if (!flushTimer) {
      flushTimer = setTimeout(flush, 2500);
    }
  }

  function trackEvent(eventType, data) {
    if (isOptedOut()) return;
    data = data || {};
    var utm = getUtmParams();
    var evt = {
      eventType: eventType,
      path: (data.path || window.location.pathname).slice(0, 512),
      url: (window.location.origin + window.location.pathname).slice(0, 1024),
      title: (document.title || '').slice(0, 256),
      referrer: (document.referrer || '').slice(0, 512),
      utmSource: utm.utm_source || undefined,
      utmMedium: utm.utm_medium || undefined,
      utmCampaign: utm.utm_campaign || undefined,
      utmTerm: utm.utm_term || undefined,
      utmContent: utm.utm_content || undefined,
      dwellTimeMs: typeof data.dwellTimeMs === 'number' ? data.dwellTimeMs : 0,
      metadata: data.metadata || undefined,
      occurredAt: new Date().toISOString()
    };
    queue.push(evt);
    if (queue.length >= BATCH_LIMIT) {
      flush();
    } else {
      scheduleFlush();
    }
  }

  function recordPageDwell() {
    var now = Date.now();
    var dwellMs = now - pageStartTime;
    if (dwellMs >= 1000) {
      trackEvent('dwell_time', {
        path: currentPagePath,
        dwellTimeMs: dwellMs
      });
      flush();
    }
    pageStartTime = now;
  }

  function onPageView() {
    recordPageDwell();
    currentPagePath = window.location.pathname;
    pageStartTime = Date.now();
    trackEvent('page_view', { path: currentPagePath });
  }

  // Hook SPA History changes
  try {
    var originalPush = history.pushState;
    history.pushState = function() {
      var res = originalPush.apply(this, arguments);
      setTimeout(onPageView, 50);
      return res;
    };
    var originalReplace = history.replaceState;
    history.replaceState = function() {
      var res = originalReplace.apply(this, arguments);
      setTimeout(onPageView, 50);
      return res;
    };
    window.addEventListener('popstate', function() {
      setTimeout(onPageView, 50);
    });
  } catch(e) {}

  // Flush dwell time on unload / visibility change
  document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') {
      recordPageDwell();
      flush();
    }
  });
  window.addEventListener('pagehide', function() {
    recordPageDwell();
    flush();
  });

  // Track clicks on actionable elements (buttons, links with data-rhinover-track)
  document.addEventListener('click', function(ev) {
    try {
      var el = ev.target;
      while (el && el !== document.body) {
        if (el.hasAttribute && (el.hasAttribute('data-rhinover-track') || el.hasAttribute('data-track'))) {
          var label = el.getAttribute('data-rhinover-track') || el.getAttribute('data-track') || el.innerText || '';
          trackEvent('click', { metadata: { label: label.slice(0, 100) } });
          return;
        }
        if (el.tagName === 'A' || el.tagName === 'BUTTON') {
          var href = el.getAttribute('href') || '';
          var isExternal = /^https?:/i.test(href) && href.indexOf(window.location.origin) !== 0;
          if (isExternal || el.tagName === 'BUTTON') {
            var btnText = (el.innerText || el.getAttribute('aria-label') || '').trim();
            if (btnText) {
              trackEvent('click', { metadata: { label: btnText.slice(0, 100), href: href.slice(0, 200) } });
            }
          }
          return;
        }
        el = el.parentElement;
      }
    } catch(e) {}
  }, true);

  // Auto-bind visitor ID to MagnetSDK and forms
  function enrichForms() {
    try {
      var forms = document.getElementsByTagName('form');
      for (var i = 0; i < forms.length; i++) {
        var f = forms[i];
        if (!f.querySelector('input[name="visitorId"]')) {
          var hidden = document.createElement('input');
          hidden.type = 'hidden';
          hidden.name = 'visitorId';
          hidden.value = visitorId;
          f.appendChild(hidden);
        }
      }
    } catch(e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      onPageView();
      enrichForms();
    });
  } else {
    onPageView();
    enrichForms();
  }

  // Public SDK API
  window.RhinoverTracker = {
    init: function(opts) {
      if (opts && opts.apiKey) scriptApiKey = opts.apiKey;
      if (opts && opts.endpoint) scriptEndpoint = opts.endpoint;
    },
    getVisitorId: function() { return visitorId; },
    getSessionId: function() { return sessionId; },
    optOut: function() {
      safeStorageSet(OPT_OUT_KEY, 'true');
      queue = [];
    },
    optIn: function() {
      safeStorageSet(OPT_OUT_KEY, 'false');
    },
    isOptedOut: isOptedOut,
    track: function(name, props) {
      trackEvent('custom', { metadata: { eventName: name, properties: props } });
    },
    flush: flush
  };
})(window, document);
`;
}
