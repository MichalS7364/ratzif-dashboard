// Inquiry details panel (SPEC.md, section 5.5).

import { TOPICS, STATUSES, CHANNELS, SOURCES } from './labels.js';
import { element, dateTime, ltr, urgencyBadge } from './dom.js';

const formatDate = (iso) => dateTime.format(new Date(iso));

function section(title, ...content) {
  const node = element('section', 'details__section');
  node.append(element('h3', '', title), ...content);
  return node;
}

function fields(pairs) {
  const list = element('dl', 'details__fields');
  for (const [label, value] of pairs) {
    const description = element('dd');
    description.append(value);
    list.append(element('dt', '', label), description);
  }
  return list;
}

function history(entries) {
  if (!entries.length) return element('p', 'details__muted', 'אין עדכונים עדיין');

  const list = element('ol', 'timeline');
  const newestFirst = [...entries].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  for (const entry of newestFirst) {
    const item = element('li');
    item.append(
      element('p', 'details__muted', `${formatDate(entry.at)} · ${entry.by}`),
      element('p', '', entry.text),
    );
    list.append(item);
  }
  return list;
}

function content(q) {
  const { customer } = q;
  const parts = [
    section('פרטי לקוח', fields([
      ['שם', customer.name],
      ['מספר לקוח', ltr(customer.accountId)],
      ['עיר', customer.city],
      ['טלפון', ltr(customer.phone)],
      ['חבילת אינטרנט', customer.plan],
      ['דגם נתב', ltr(customer.routerModel)],
    ])),
    section('פרטי הפנייה', fields([
      ['קטגוריה', TOPICS[q.topic]],
      ['ערוץ', CHANNELS[q.channel]],
      ['נציג מטפל', q.assignedRep?.name ?? 'טרם שויך'],
      ['נפתחה', formatDate(q.openedAt)],
      ['עודכנה לאחרונה', formatDate(q.updatedAt)],
      ['נפתרה', q.resolvedAt ? formatDate(q.resolvedAt) : '—'],
    ])),
    section('תיאור', element('p', '', q.description)),
    section('היסטוריית טיפול', history(q.history)),
  ];
  if (q.satisfaction) {
    const { score, source } = q.satisfaction;
    parts.push(section('שביעות רצון', element('p', '', `דירוג ${score} מתוך 5 · ${SOURCES[source]}`)));
  }
  return parts;
}

export function createDetails(dialog, { onClose }) {
  const find = (selector) => dialog.querySelector(selector);
  let openId = null;

  find('[data-close-details]').addEventListener('click', () => dialog.close());

  // The inner wrapper covers the whole panel, so a click on the dialog itself is the backdrop.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  // Fires for the close button, the backdrop and Escape alike.
  dialog.addEventListener('close', () => onClose(openId));

  return {
    open(q) {
      openId = q.id;
      find('.details__id').replaceChildren(ltr(q.id));
      find('#details-title').textContent = q.subject;
      find('.details__badges').replaceChildren(
        urgencyBadge(q.urgency),
        element('span', 'badge badge--status', STATUSES[q.status]),
      );
      find('.details__body').replaceChildren(...content(q));
      dialog.showModal();
      find('.details__inner').scrollTop = 0;
    },
  };
}
