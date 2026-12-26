import { computeKpis } from './metrics.js';
import { renderCharts, setUpTabs } from './charts.js';
import { createTable } from './table.js';
import { createDetails } from './details.js';
import { dateTime } from './dom.js';
import { API_URL } from './config.js';


const integer = new Intl.NumberFormat('he-IL');
const oneDecimal = new Intl.NumberFormat('he-IL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('he-IL', { style: 'percent', maximumFractionDigits: 0 });

const $ = (selector) => document.querySelector(selector);
const details = createDetails($('#details'), { onClose: (id) => table.focusInquiry(id) });
const table = createTable($('#inquiries'), { onOpen: details.open });

function setCard(name, value, note, unit) {
  const card = $(`[data-kpi="${name}"]`);
  const valueElement = card.querySelector('.kpi__value');
  valueElement.textContent = value;
  if (unit) {
    const unitElement = document.createElement('span');
    unitElement.className = 'kpi__unit';
    unitElement.textContent = unit;
    valueElement.append(' ', unitElement);
  }
  if (note !== undefined) card.querySelector('.kpi__note').textContent = note;
  return card;
}

function renderKpis(kpis) {
  setCard('open', integer.format(kpis.open));

  const urgentCard = setCard('urgent', integer.format(kpis.urgent));
  urgentCard.classList.toggle('kpi--alert', kpis.urgent > 0);

  if (kpis.avgHandlingHours === null) {
    setCard('handling', '—', 'אין נתונים');
  } else {
    setCard(
      'handling',
      oneDecimal.format(kpis.avgHandlingHours),
      kpis.resolvedCount === 1 ? 'לפי פנייה אחת שנפתרה' : `לפי ${integer.format(kpis.resolvedCount)} פניות שנפתרו`,
      'שעות',
    );
  }

  if (kpis.csat === null) {
    setCard('csat', '—', 'אין נתונים');
  } else {
    setCard(
      'csat',
      percent.format(kpis.csat),
      kpis.ratingCount === 1 ? 'מבוסס על דירוג אחד' : `מבוסס על ${integer.format(kpis.ratingCount)} דירוגים`,
    );
  }

  const { survey, agentReport } = kpis.ratingsBySource;
  $('#csat-sources').textContent =
    `סקר לקוחות: ${integer.format(survey)}\nדיווח נציג: ${integer.format(agentReport)}`;
}

// Rows the Worker could not read are reported, so the figures are never quietly wrong.
function showSkipped(skipped) {
  if (!skipped.length) return;
  console.warn('Rows left out:', skipped.map((row) => `${row.id}: ${row.problems.join(', ')}`).join(' | '));
  $('#skipped').textContent = skipped.length === 1
    ? 'פנייה אחת לא נטענה כי חסרים בה נתונים או שהם שגויים'
    : `${integer.format(skipped.length)} פניות לא נטענו כי חסרים בהן נתונים או שהם שגויים`;
  $('#skipped').hidden = false;
}

async function load() {
  const grid = $('#kpi-grid');
  $('#load-error').hidden = true;
  $('#empty').hidden = true;
  $('#skipped').hidden = true;
  grid.hidden = false;
  grid.setAttribute('aria-busy', 'true');
  const charts = $('#charts');
  charts.hidden = false;
  charts.setAttribute('aria-busy', 'true');
  const inquiriesSection = $('#inquiries');
  inquiriesSection.hidden = false;
  inquiriesSection.setAttribute('aria-busy', 'true');

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { meta, inquiries } = await response.json();

    showSkipped(meta.skipped ?? []);
    renderKpis(computeKpis(inquiries));
    renderCharts(inquiries);
    charts.setAttribute('aria-busy', 'false');
    table.setData(inquiries);
    inquiriesSection.hidden = inquiries.length === 0;
    inquiriesSection.setAttribute('aria-busy', 'false');
    $('#data-date').textContent = `נתונים נכון ל־${dateTime.format(new Date(meta.generatedAt))}`;
    $('#data-date').hidden = false;
    $('#empty').hidden = inquiries.length > 0;
    grid.setAttribute('aria-busy', 'false');
  } catch (error) {
    console.error('Loading inquiries failed:', error.message);
    grid.hidden = true;
    charts.hidden = true;
    inquiriesSection.hidden = true;
    $('#load-error').hidden = false;
  }
}

$('#retry').addEventListener('click', load);
$('[data-kpi="urgent"] .kpi__action').addEventListener('click', () => table.showUrgent());
setUpTabs($('[role="tablist"]'));
load();
