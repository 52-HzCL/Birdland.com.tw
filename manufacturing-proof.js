(() => {
  'use strict';
  const figure = document.querySelector('.bl-mfg .mfg-figure');
  if (!figure) return;
  const button = figure.querySelector('.mfg-toggle');
  const icon = figure.querySelector('.mfg-plus');
  const wide = figure.querySelector('.mfg-wide');
  const close = figure.querySelector('.mfg-close');
  if (!button || !icon || !wide || !close) return;
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    figure.dataset.detail = String(active);
    button.setAttribute('aria-pressed', String(active));
    wide.setAttribute('aria-hidden', String(active));
    close.setAttribute('aria-hidden', String(!active));
    icon.textContent = active ? '−' : '+';
  });
  button.hidden = false;
})();
