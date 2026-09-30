import * as icons from './icons';
import { submitDealService } from './services';

export const buildWidget = (flow, apiKey, baseUrl, branding = {}) => {
  const answers = {};
  let currentStep = 0;

  // ── Element Factory ──
  const createElement = (tagName, properties = {}, innerHTML = '') => {
    const element = document.createElement(tagName);
    Object.assign(element, properties);
    if (innerHTML) element.innerHTML = innerHTML;
    return element;
  };

  const widget = createElement('div', { id: 'magnet-widget' });

  // ── Header ──
  const logoUrl = branding.logoUrl || './assets/roxiler_logo.png';
  const agentName = branding.agentName || 'Kenneth';

  const header = createElement(
    'div',
    { className: 'magnet-header' },
    `
    <div class="magnet-avatar-wrapper">
      <div class="magnet-avatar">
        <img src="${logoUrl}" alt="${agentName} avatar" />
      </div>
      <span class="magnet-status-dot" title="Online"></span>
    </div>
    <div class="magnet-header-info">
      <div class="magnet-header-name">${agentName}</div>
      <div class="magnet-header-subtitle">Online · Typically replies instantly</div>
    </div>
    <div class="magnet-header-close" role="button" tabindex="0">${icons.close}</div>
  `
  );

  // ── Body ──
  const body = createElement('div', { className: 'magnet-body' });
  body.setAttribute('aria-live', 'polite');

  // ── Footer ──
  const footer = createElement(
    'div',
    { className: 'magnet-footer' },
    `
    <div class="magnet-input-wrapper">
      <textarea class="magnet-input" placeholder="Write a message…" rows="1"></textarea>
      <div class="magnet-actions">
        <button class="magnet-action-btn magnet-action-btn-send">${icons.send}</button>
      </div>
    </div>
  `
  );

  widget.append(header, body, footer);

  // ── Element References ──
  const inputField = footer.querySelector('.magnet-input');
  const sendButton = footer.querySelector('.magnet-action-btn-send');
  const closeButton = header.querySelector('.magnet-header-close');

  // ── Utility Functions ──
  const scrollToBottom = () => {
    body.scrollTop = body.scrollHeight;
  };

  const appendMessage = (text, sender = 'agent') => {
    const messageElement = createElement(
      'div',
      { className: `magnet-msg magnet-msg-${sender}` },
      `<div class="magnet-bubble">${text}</div>`
    );
    body.appendChild(messageElement);
    scrollToBottom();
  };

  const showTypingIndicator = () => {
    const typingElement = createElement(
      'div',
      { className: 'magnet-typing-indicator' },
      `
      <span class="magnet-typing-dot"></span>
      <span class="magnet-typing-dot"></span>
      <span class="magnet-typing-dot"></span>
    `
    );

    body.appendChild(typingElement);
    scrollToBottom();

    return () => typingElement.remove();
  };

  const closeWidget = () => {
    widget.classList.remove('open');
    const launcherButton = document.getElementById('magnet-widget-btn');
    if (launcherButton) launcherButton.classList.remove('open');
  };

  // ── Flow Logic ──
  const proceedToNextStep = async () => {
    if (currentStep >= flow.length) {
      const removeTyping = showTypingIndicator();

      try {
        await submitDealService(answers, apiKey, baseUrl);
        removeTyping();

        body.innerHTML = `
          <div class="magnet-success">
            <div class="magnet-success-icon">✅</div>
            <div class="magnet-success-title">You're all set!</div>
            <div class="magnet-success-sub">We'll be in touch shortly.</div>
          </div>
        `;

        footer.style.display = 'none';
      } catch {
        removeTyping();
        appendMessage('Something went wrong. Please try again.');
        inputField.disabled = false;
      }

      return;
    }

    const step = flow[currentStep];
    const removeTyping = showTypingIndicator();

    setTimeout(() => {
      removeTyping();
      appendMessage(step.label);

      inputField.placeholder = step.label;
      inputField.disabled = false;
      inputField.focus();
    }, 600);
  };

  const handleUserInput = () => {
    const userInput = inputField.value.trim();
    if (!userInput) return;

    const stepKey = flow[currentStep].key;

    appendMessage(userInput, 'user');
    answers[stepKey] = userInput;

    inputField.value = '';
    inputField.disabled = true;

    currentStep++;
    setTimeout(proceedToNextStep, 400);
  };

  // ── Event Listeners ──
  sendButton.onclick = handleUserInput;

  inputField.onkeydown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleUserInput();
    }
  };

  inputField.oninput = () => {
    inputField.rows = Math.min(5, Math.floor(inputField.scrollHeight / 20));
  };

  closeButton.onclick = closeWidget;

  widget.onkeydown = (event) => {
    if (event.key === 'Escape') closeWidget();
  };

  // ── Initialization ──
  inputField.disabled = true;

  setTimeout(() => {
    appendMessage(
      'I am your dedicated assistant for <strong>Magnet</strong> — a modern CRM designed to streamline your workflow.'
    );
    setTimeout(proceedToNextStep, 800);
  }, 300);

  return widget;
};