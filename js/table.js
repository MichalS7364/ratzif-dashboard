// Inquiries table: search, filters, sorting and pagination (SPEC.md, section 5.4).

import { isOpen } from './metrics.js';
import { TOPICS, STATUSES, CHANNELS, URGENCIES } from './labels.js';
import { element, dateTime, ltr, urgencyBadge } from './dom.js';

export const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 200;

const URGENCY_ORDER = Object.keys(URGENCIES); // low to urgent
const STATUS_ORDER = Object.keys(STATUSES); // workflow order
const OPEN_STATUSES = STATUS_ORDER.filter((status) => status !== 'resolved');

const SORT_VALUES = {
  id: (q) => q.id,
  urgency: (q) => URGENCY_ORDER.indexOf(q.urgency),
  status: (q) => STATUS_ORDER.indexOf(q.status),
  openedAt: (q) => Date.parse(q.openedAt),
};

const compare = (a, b) => (a > b) - (a < b);

// Open before resolved, then urgency from high to low, then oldest first.
const defaultOrder = (a, b) =>
  compare(!isOpen(a), !isOpen(b))
  || compare(SORT_VALUES.urgency(b), SORT_VALUES.urgency(a))
  || compare(SORT_VALUES.openedAt(a), SORT_VALUES.openedAt(b));

export function queryInquiries(inquiries, { search, statuses, urgencies, sort, page }) {
  const term = search.trim().toLocaleLowerCase();

  const matches = inquiries.filter((q) =>
    (!term || [q.id, q.customer.name, q.subject].some((text) => text.toLocaleLowerCase().includes(term)))
    && (!statuses.size || statuses.has(q.status))
    && (!urgencies.size || urgencies.has(q.urgency)));

  matches.sort((a, b) => {
    const chosen = sort
      ? compare(SORT_VALUES[sort.key](a), SORT_VALUES[sort.key](b)) * sort.direction
      : 0;
    return chosen || defaultOrder(a, b);
  });

  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const current = Math.min(page, pages);

  return {
    matches: matches.length,
    rows: matches.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    page: current,
    pages,
  };
}

const isUrgentOpen = (q) => q.urgency === 'urgent' && isOpen(q);

// A real button gives keyboard and screen reader users something to activate.
function openButton(className) {
  const button = element('button', className);
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  return button;
}

function tableRow(q) {
  const row = element('tr', isUrgentOpen(q) ? 'is-urgent' : '');
  row.dataset.id = q.id;
  const open = openButton('row-open');
  open.append(ltr(q.id));
  const cell = (content, className) => {
    const td = element('td', className);
    td.append(content);
    row.append(td);
  };

  cell(open);
  cell(q.customer.name);
  cell(q.subject);
  cell(TOPICS[q.topic], 'col-wide');
  cell(urgencyBadge(q.urgency));
  cell(STATUSES[q.status]);
  cell(CHANNELS[q.channel], 'col-wide');
  cell(q.assignedRep?.name ?? 'טרם שויך', 'col-wide');
  cell(dateTime.format(new Date(q.openedAt)));
  return row;
}

function card(q) {
  const button = openButton(isUrgentOpen(q) ? 'inquiry-card is-urgent' : 'inquiry-card');
  button.dataset.id = q.id;
  const top = element('span', 'inquiry-card__top');
  top.append(urgencyBadge(q.urgency), ltr(q.id));
  button.append(
    top,
    element('span', 'inquiry-card__subject', q.subject),
    element('span', 'inquiry-card__meta', `${q.customer.name} · ${STATUSES[q.status]}`),
  );

  const item = element('li');
  item.append(button);
  return item;
}

export function createTable(root, { onOpen }) {
  const find = (selector) => root.querySelector(selector);
  const findAll = (selector) => [...root.querySelectorAll(selector)];

  const searchInput = find('input[type="search"]');
  const sheet = find('dialog');
  const pagination = find('.pagination');
  const dropdowns = findAll('details.filter');

  const initialState = () => ({
    search: '', statuses: new Set(), urgencies: new Set(), sort: null, page: 1,
  });
  let state = initialState();
  let inquiries = [];
  let searchTimer;

  // The same options appear in the desktop dropdowns and in the mobile sheet.
  const options = {
    statuses: Object.entries(STATUSES),
    urgencies: Object.entries(URGENCIES).reverse(),
  };
  for (const container of findAll('[data-options]')) {
    const field = container.dataset.options;
    for (const [value, label] of options[field]) {
      const input = element('input');
      input.type = 'checkbox';
      input.value = value;
      input.dataset.field = field;
      const wrapper = element('label', 'option');
      wrapper.append(input, label);
      container.append(wrapper);
    }
  }

  function setBadge(badge, count) {
    badge.textContent = count;
    badge.hidden = count === 0;
  }

  function pageButton(label, page, { current = false, disabled = false } = {}) {
    const button = element('button', 'button', label);
    button.type = 'button';
    button.dataset.page = page;
    button.disabled = disabled;
    if (current) button.setAttribute('aria-current', 'page');
    return button;
  }

  function render() {
    const result = queryInquiries(inquiries, state);
    state.page = result.page;

    for (const input of findAll('input[data-field]')) {
      input.checked = state[input.dataset.field].has(input.value);
    }
    for (const dropdown of dropdowns) {
      setBadge(dropdown.querySelector('.filter__badge'), state[dropdown.dataset.filter].size);
    }
    setBadge(find('.filters-toggle .filter__badge'), state.statuses.size + state.urgencies.size);

    for (const header of findAll('th[data-sort]')) {
      const active = state.sort?.key === header.dataset.sort;
      if (active) header.setAttribute('aria-sort', state.sort.direction === 1 ? 'ascending' : 'descending');
      else header.removeAttribute('aria-sort');
    }

    find('tbody').replaceChildren(...result.rows.map(tableRow));
    find('.inquiry-cards').replaceChildren(...result.rows.map(card));
    find('.inquiries__count').textContent = `מציג ${result.matches} מתוך ${inquiries.length} פניות`;

    find('.no-results').hidden = result.matches > 0;
    find('.inquiries__body').hidden = result.matches === 0;
    find('.toolbar [data-clear]').hidden =
      !(state.search || state.statuses.size || state.urgencies.size || state.sort);

    const hadFocus = pagination.contains(document.activeElement);
    pagination.hidden = result.pages === 1;
    pagination.replaceChildren(
      pageButton('הקודם', result.page - 1, { disabled: result.page === 1 }),
      ...Array.from({ length: result.pages }, (_, i) =>
        pageButton(String(i + 1), i + 1, { current: i + 1 === result.page })),
      pageButton('הבא', result.page + 1, { disabled: result.page === result.pages }),
    );
    if (hadFocus) pagination.querySelector('[aria-current]').focus();
  }

  function update(changes) {
    state = { ...state, page: 1, ...changes };
    render();
  }

  function reset(changes = {}) {
    clearTimeout(searchTimer);
    searchInput.value = '';
    state = initialState();
    update(changes);
  }

  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => update({ search: searchInput.value }), SEARCH_DELAY_MS);
  });

  root.addEventListener('change', (event) => {
    const { field } = event.target.dataset;
    if (!field) return;
    const values = new Set(state[field]);
    if (event.target.checked) values.add(event.target.value);
    else values.delete(event.target.value);
    update({ [field]: values });
  });

  root.addEventListener('click', (event) => {
    const entry = event.target.closest('[data-id]');
    if (entry) {
      // Dragging to select text in a row should not open it.
      if (!String(getSelection())) onOpen(inquiries.find((q) => q.id === entry.dataset.id));
      return;
    }

    const button = event.target.closest('button');
    if (!button) return;

    if (button.matches('[data-clear]')) {
      reset();
      // The button that was clicked may be hidden now.
      if (!sheet.open) searchInput.focus();
    } else if (button.matches('.filters-toggle')) {
      sheet.showModal();
    } else if (button.matches('[data-close]')) {
      sheet.close();
    } else if (button.dataset.page) {
      update({ page: Number(button.dataset.page) });
    } else if (button.closest('th[data-sort]')) {
      const key = button.closest('th').dataset.sort;
      const direction = state.sort?.key === key ? -state.sort.direction : 1;
      update({ sort: { key, direction } });
    }
  });

  // Dropdowns close on an outside click or Escape.
  document.addEventListener('click', (event) => {
    for (const dropdown of dropdowns) {
      if (!dropdown.contains(event.target)) dropdown.open = false;
    }
  });
  for (const dropdown of dropdowns) {
    dropdown.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !dropdown.open) return;
      dropdown.open = false;
      dropdown.querySelector('summary').focus();
    });
  }

  // The sheet is a phone control only.
  matchMedia('(min-width: 640px)').addEventListener('change', (event) => {
    if (event.matches && sheet.open) sheet.close();
  });

  return {
    setData(data) {
      inquiries = data;
      render();
    },
    // Returns focus to the row or card of an inquiry, whichever is on screen.
    focusInquiry(id) {
      const entry = findAll(`[data-id="${id}"]`).find((node) => node.getClientRects().length);
      const target = entry?.matches('button') ? entry : entry?.querySelector('button');
      target?.focus({ preventScroll: true });
    },
    showUrgent() {
      if (!inquiries.length) return;
      reset({ urgencies: new Set(['urgent']), statuses: new Set(OPEN_STATUSES) });
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      root.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
      find('h2').focus({ preventScroll: true });
    },
  };
}
