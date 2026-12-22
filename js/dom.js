// Small helpers shared by the dashboard modules.

import { URGENCIES } from './labels.js';

export const dateTime = new Intl.DateTimeFormat('he-IL', {
  timeZone: 'Asia/Jerusalem',
  day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit',
});

// Text always goes through textContent, never innerHTML.
export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Keeps IDs, phone numbers and model names readable inside Hebrew text.
export function ltr(text) {
  const node = element('bdi', 'ltr', text);
  node.dir = 'ltr';
  return node;
}

export function urgencyBadge(urgency) {
  const badge = element('span', `badge badge--${urgency}`, URGENCIES[urgency]);
  if (urgency === 'urgent') {
    const icon = document.querySelector('[data-warning-icon]').cloneNode(true);
    icon.removeAttribute('data-warning-icon');
    icon.setAttribute('class', 'badge__icon');
    badge.prepend(icon);
  }
  return badge;
}
