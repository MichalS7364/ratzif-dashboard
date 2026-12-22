// Horizontal bar charts and their tabs (SPEC.md, section 5.3).

import { countBy } from './metrics.js';
import { TOPICS, STATUSES, CHANNELS } from './labels.js';

const integer = new Intl.NumberFormat('he-IL');
const percent = new Intl.NumberFormat('he-IL', { style: 'percent', maximumFractionDigits: 0 });

const CHARTS = [
  { id: 'chart-topic', field: 'topic', labels: TOPICS, sortByCount: true },
  { id: 'chart-status', field: 'status', labels: STATUSES, sortByCount: false },
  { id: 'chart-channel', field: 'channel', labels: CHANNELS, sortByCount: true },
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function barRow({ label, count, share }, max) {
  const amount = count === 1 ? 'פנייה אחת' : `${integer.format(count)} פניות`;
  const summary = `${label}: ${amount}, ${percent.format(share)}`;

  const row = element('div', 'bar-row');
  row.tabIndex = 0;
  row.setAttribute('role', 'img');
  row.setAttribute('aria-label', summary);

  const track = element('span', 'bar-row__track');
  const bar = element('span', 'bar-row__bar');
  bar.style.inlineSize = `${max ? (count / max) * 100 : 0}%`;
  track.append(bar);

  row.append(
    element('span', 'bar-row__label', label),
    track,
    element('span', 'bar-row__count', integer.format(count)),
    element('span', 'bar-row__tooltip', summary),
  );
  row.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') row.blur();
  });

  const item = element('li');
  item.append(row);
  return item;
}

function dataTable(title, data) {
  const table = element('table');
  table.append(element('caption', '', title));

  const head = table.createTHead().insertRow();
  for (const text of ['קטגוריה', 'מספר פניות', 'אחוז']) {
    const cell = element('th', '', text);
    cell.scope = 'col';
    head.append(cell);
  }

  const body = table.createTBody();
  for (const { label, count, share } of data) {
    const row = body.insertRow();
    const name = element('th', '', label);
    name.scope = 'row';
    row.append(name, element('td', '', integer.format(count)), element('td', '', percent.format(share)));
  }
  return table;
}

export function renderCharts(inquiries) {
  for (const { id, field, labels, sortByCount } of CHARTS) {
    const container = document.getElementById(id);
    const data = countBy(inquiries, field, Object.keys(labels))
      .map((entry) => ({ ...entry, label: labels[entry.key] }));
    // Array sort is stable, so ties keep the order of the labels.
    if (sortByCount) data.sort((a, b) => b.count - a.count);

    const max = Math.max(0, ...data.map((entry) => entry.count));
    const list = element('ul', 'bar-list');
    list.append(...data.map((entry) => barRow(entry, max)));

    // A table ignores a 1px width, so the wrapper does the hiding.
    const hidden = element('div', 'visually-hidden');
    hidden.append(dataTable(container.dataset.title, data));

    container.replaceChildren(list, hidden);
  }
}

export function setUpTabs(tablist) {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];

  function select(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
  }

  tablist.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) select(tab);
  });

  tablist.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(event.target);
    // Right-to-left: the left arrow moves forward.
    const step = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if (current < 0 || !step) return;
    event.preventDefault();
    const next = tabs[(current + step + tabs.length) % tabs.length];
    select(next);
    next.focus();
  });
}
