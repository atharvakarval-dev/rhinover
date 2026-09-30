import * as icons from './icons';

export const createLauncher = (widget) => {
  const button = document.createElement('button');
  button.id = 'magnet-widget-btn';

  button.innerHTML = `
    <div class="magnet-btn-icon magnet-btn-icon-launcher">${icons.launcher}</div>
    <div class="magnet-btn-icon magnet-btn-icon-cancel">${icons.close}</div>
  `;

  button.addEventListener('click', () => {
    const isOpen = widget.classList.toggle('open');
    button.classList.toggle('open', isOpen);
  });

  return button;
};
