// Cloudflare Worker: reads the Airtable table and returns it in the shape the dashboard expects.
//
// Secrets, set in Cloudflare and never written here:
//   AIRTABLE_TOKEN    read-only personal access token
//   AIRTABLE_BASE_ID  starts with "app"
//
// This file is self-contained so it can be pasted into the Cloudflare editor.

const TABLE_NAME = 'Inquiries';
const ALLOWED_ORIGINS = [
  'https://michals7364.github.io',
  'http://localhost:8001',
  'http://localhost:8080',
];
const CACHE_MS = 60_000;

const ENUMS = {
  topic: ['internet_fault', 'router', 'billing', 'disconnections'],
  urgency: ['low', 'medium', 'high', 'urgent'],
  status: ['new', 'in_progress', 'waiting_customer', 'technician_scheduled', 'resolved'],
  channel: ['phone', 'whatsapp', 'chat', 'email'],
};
const SOURCES = ['survey', 'agent_report'];
// A time without a zone would silently shift by hours, so the zone is required.
const ISO_DATE = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:?\d\d)$/;

// customer_accountId, customer_account_id and Customer_AccountID are all the same field.
const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

const isDate = (value) => ISO_DATE.test(value) && !Number.isNaN(Date.parse(value));

function parseHistory(value) {
  if (!value) return [];
  try {
    const entries = JSON.parse(value);
    return Array.isArray(entries)
      ? entries.filter((e) => e && isDate(String(e.at)) && e.by && e.text)
        .map((e) => ({ at: String(e.at), by: String(e.by), text: String(e.text) }))
      : [];
  } catch {
    return [];
  }
}

// Returns { inquiry } or { id, problems } for a row that cannot be shown.
export function toInquiry(fields) {
  const byName = new Map(Object.entries(fields).map(([key, value]) => [normalize(key), value]));
  // Airtable leaves empty fields out of the response.
  const get = (name) => String(byName.get(normalize(name)) ?? '').trim();
  const problems = [];

  const required = (name) => {
    const value = get(name);
    if (!value) problems.push(name);
    return value;
  };
  const oneOf = (name) => {
    const value = get(name).toLowerCase();
    if (!ENUMS[name].includes(value)) problems.push(name);
    return value;
  };

  const id = required('id');
  const status = oneOf('status');
  const openedAt = get('openedAt');
  if (!isDate(openedAt)) problems.push('openedAt');
  const updatedAt = get('updatedAt') || openedAt;
  if (get('updatedAt') && !isDate(updatedAt)) problems.push('updatedAt');
  const resolvedAt = status === 'resolved' ? get('resolvedAt') : '';
  if (status === 'resolved' && !isDate(resolvedAt)) problems.push('resolvedAt');

  const score = Number(get('satisfaction_score'));
  const source = get('satisfaction_source').toLowerCase();
  const rated = Number.isInteger(score) && score >= 1 && score <= 5 && SOURCES.includes(source);
  if (get('satisfaction_score') && !rated) problems.push('satisfaction');

  const repName = get('assignedRep_name');

  const inquiry = {
    id,
    customer: {
      name: required('customer_name'),
      accountId: get('customer_accountId'),
      phone: get('customer_phone'),
      city: get('customer_city'),
      plan: get('customer_plan'),
      routerModel: get('customer_routerModel'),
    },
    subject: required('subject'),
    description: get('description'),
    topic: oneOf('topic'),
    urgency: oneOf('urgency'),
    status,
    channel: oneOf('channel'),
    assignedRep: repName ? { id: get('assignedRep_id'), name: repName } : null,
    openedAt,
    updatedAt,
    resolvedAt: resolvedAt || null,
    satisfaction: rated && status === 'resolved' ? { score, source } : null,
    history: parseHistory(get('history')),
  };

  return problems.length ? { id: id || '(no id)', problems } : { inquiry };
}

async function readTable(env) {
  const url = new URL(
    `https://api.airtable.com/v0/${env.AIRTABLE_BASE_ID}/${encodeURIComponent(TABLE_NAME)}`,
  );
  const records = [];
  let offset;
  do {
    if (offset) url.searchParams.set('offset', offset);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${env.AIRTABLE_TOKEN}` },
    });
    if (!response.ok) throw Object.assign(new Error('Airtable request failed'), { status: response.status });
    const page = await response.json();
    records.push(...page.records);
    offset = page.offset;
  } while (offset);
  return records;
}

export function buildPayload(records, now = new Date()) {
  const inquiries = [];
  const skipped = [];
  const seen = new Set();

  for (const record of records) {
    // Blank rows at the bottom of a table are not errors.
    if (!Object.keys(record.fields).length) continue;
    const result = toInquiry(record.fields);
    if (!result.inquiry) skipped.push(result);
    else if (seen.has(result.inquiry.id)) skipped.push({ id: result.inquiry.id, problems: ['duplicate id'] });
    else {
      seen.add(result.inquiry.id);
      inquiries.push(result.inquiry);
    }
  }

  // Problems name the field only, never its value.
  return { meta: { company: 'רציף', generatedAt: now.toISOString(), skipped }, inquiries };
}

// Keeps repeated page loads from using up the Airtable request limit.
let cache = null;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = { 'Content-Type': 'application/json; charset=utf-8', Vary: 'Origin' };
    // This limits which web pages may read the reply. It does not stop direct requests.
    if (ALLOWED_ORIGINS.includes(origin)) headers['Access-Control-Allow-Origin'] = origin;
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'GET') return reply({ error: 'method not allowed' }, 405);
    if (!env.AIRTABLE_TOKEN || !env.AIRTABLE_BASE_ID) return reply({ error: 'secrets are missing' }, 500);

    try {
      if (!cache || Date.now() - cache.at > CACHE_MS) {
        cache = { at: Date.now(), payload: buildPayload(await readTable(env)) };
      }
      return reply(cache.payload);
    } catch (error) {
      console.error(error.message, error.status);
      // 401/403: the token. 404: the base ID or table name.
      return reply({ error: 'airtable', status: error.status ?? null }, 502);
    }
  },
};
