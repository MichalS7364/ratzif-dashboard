# SPEC: Customer Service Dashboard — "רציף" (Ratzif)

Technical and product specification, version 1.0, 2026-12-22.

"רציף" is a fictional internet service provider. The Hebrew word means "continuous, uninterrupted", which is the promise a connectivity company makes. Tagline: **אינטרנט ברצף** ("Internet without breaks"). All names, people and data in this document are invented.

---

## 1. Project Objective

Build a single dashboard that centralizes customer inquiries about internet connectivity issues and technical faults, so that a service team can:

1. See the current load at a glance (open, urgent, handling time, satisfaction).
2. Spot patterns (which topics, statuses and channels dominate).
3. Find any inquiry quickly and read its full details.

**Users:** service representative (finds and reads inquiries), shift manager (watches KPIs and urgent load).

### 1.1 Scope of v1

| In scope | Out of scope |
|---|---|
| Read-only dashboard on invented data held in Airtable | Creating or editing inquiries |
| KPI cards, charts, inquiries table, details panel | Login, roles and permissions |
| Search, filter, sort, pagination | Writing to Airtable, live updates |
| Hebrew RTL, mobile and desktop | Other languages, dark mode |

---

## 2. Branding

### 2.1 Logo

A blue rounded square holding one unbroken white signal line (continuity), ending in an orange dot (the connected customer). The mark sits on the right of the wordmark, as RTL reading order requires.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 56" width="176" height="56" role="img" aria-label="רציף">
  <rect x="120" y="0" width="56" height="56" rx="14" fill="#0B4F9C"/>
  <path d="M166 34 C160 34 160 20 153 20 C146 20 147 38 140 38 C135 38 135 30 132 29"
        fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  <circle cx="132" cy="29" r="6" fill="#F7801E"/>
  <text x="108" y="40" direction="rtl" text-anchor="start"
        font-family="Heebo, Assistant, Arial, sans-serif" font-size="36" font-weight="800"
        fill="#10223A">רציף</text>
</svg>
```

- **Favicon / compact header:** the square mark only (`viewBox="120 0 56 56"`, without the `<text>`).
- **Clear space:** at least a quarter of the mark's width on every side.
- For production, convert the wordmark to paths so it does not depend on the installed font.

### 2.2 Color palette

| Token | Hex | Use |
|---|---|---|
| `--blue-700` | `#0B4F9C` | Primary: header accents, buttons, links, logo |
| `--blue-500` | `#1F6FD1` | Chart bars, focus ring |
| `--blue-050` | `#EAF2FC` | Row hover, selected state, info badges |
| `--orange-500` | `#F7801E` | Urgent highlight, logo dot |
| `--orange-700` | `#A34700` | Orange text on light backgrounds |
| `--orange-050` | `#FFF1E4` | "High" badge background |
| `--navy-900` | `#10223A` | Body text |
| `--gray-600` | `#4E5D73` | Secondary text |
| `--gray-300` | `#CBD6E4` | Card borders and dividers (decorative only) |
| `--control-border` | `#6B7A90` | Borders of inputs and selects |
| `--bg` | `#F5F8FC` | Page background |
| `--white` | `#FFFFFF` | Cards and panels |

**Contrast (WCAG 2.1):**

| Foreground on background | Ratio | Verdict |
|---|---|---|
| navy-900 on white | 16.0:1 | AAA |
| gray-600 on white | 6.7:1 | AA |
| white on blue-700 | 8.0:1 | AAA |
| navy-900 on orange-500 | 6.1:1 | AA |
| orange-700 on white | 6.1:1 | AA |
| orange-700 on orange-050 | 5.5:1 | AA |
| blue-500 on white | 4.9:1 | AA |
| control-border on white | 4.4:1 | Passes the 3:1 minimum for controls |
| white on orange-500 | 2.6:1 | **Fails. Never use this pair.** |

### 2.3 Typography and shape

- Font: **Heebo**, fallback `Assistant, Arial, sans-serif`.
- Sizes: page title 24px, card title 16px, body 15px, secondary 13px (minimum), KPI value 36px (28px on mobile).
- Numbers in the table use `font-variant-numeric: tabular-nums`.
- Spacing on an 8px grid. Card radius 12px, soft shadow, 1px `--gray-300` border.

---

## 3. Language and Directionality

- The entire interface is in Hebrew: labels, buttons, placeholders, tooltips, empty and error messages, `aria-label`s and the page title (`רציף | דשבורד שירות לקוחות`).
- Root element: `<html lang="he" dir="rtl">`.
- Use **CSS logical properties** (`margin-inline-start`, `padding-inline-end`, `inset-inline-end`, `text-align: start`). Do not use `left` / `right`.
- **Mixed-direction text:** wrap inquiry IDs, account numbers, phone numbers and router models in `<bdi dir="ltr">`.
- **Dates:** `Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem' })`, shown as `22.12.2026, 08:15`.
- **Numbers:** `Intl.NumberFormat('he-IL')`.
- **Charts:** category labels on the right, bars grow from right to left.
- **Icons:** mirror directional icons (arrows, chevrons, back). Do not mirror search, phone or logos.
- Stored data keys and enum values are in English; the UI maps them to Hebrew (section 7.2).

---

## 4. Responsive Design

| Breakpoint | KPI cards | Charts | Inquiries | Details |
|---|---|---|---|---|
| Desktop, ≥ 1024px | 4 in a row | 2 side by side | Full table | Side panel, 440px, opens from the left |
| Tablet, 640–1023px | 2 × 2 | Stacked | Table: ID, customer, subject, urgency, status, date | Side panel, 70% width |
| Mobile, < 640px | 2 × 2 | Stacked | Card list | Full-screen sheet with a back button |

- Supported from 360px width, with no horizontal page scroll.
- Touch targets at least 44 × 44px.
- On mobile the search field stays visible and the filters open in a bottom sheet, with a badge showing how many are active.
- Content width is capped at 1440px and centered.

---

## 5. Screen Layout

One page. The wireframes use English placeholders and are drawn **as seen on screen**: reading starts at the right.

**Desktop**

```
+------------------------------------------------------------------+
|                          updated 22.12 12:00   title    [LOGO]   |  header
+------------------------------------------------------------------+
| [ CSAT 80% ]  [ Avg. time ]  [ URGENT 2 ]  [ Open inquiries 6 ]  |  KPI cards
+--------------------------------+---------------------------------+
| By status | By channel (tabs)  | Inquiries by topic              |  charts
| ████████                       |                       █████████ |
+--------------------------------+---------------------------------+
| [clear]  [urgency v]  [status v]        [ search...            ] |  toolbar
| opened | rep | channel | status | urgency | topic | subject |... |  table
|                                                     < 1 2 >      |
+------------------------------------------------------------------+
```

**Mobile**

```
+--------------------------+
|        title      [LOGO] |
+--------------------------+
| [ Urgent ] [ Open ]      |
| [ CSAT   ] [ Avg. time ] |
+--------------------------+
| Chart: by topic          |
| Chart: status / channel  |
+--------------------------+
| [filters] [ search... ]  |
| +----------------------+ |
| | urgency      ID      | |
| | subject              | |
| | customer   · status  | |
| +----------------------+ |
+--------------------------+
```

### 5.1 Header

Logo (right), title `מוקד פניות שירות`, and `נתונים נכון ל־{date}` taken from `meta.generatedAt`.

### 5.2 KPI cards

Order from the right: open, urgent, average handling time, satisfaction. Each card has a title, a large value and a one-line explanation.

**Open** means any status other than `resolved`.

| Card (Hebrew title) | Calculation | Format | Explanation line |
|---|---|---|---|
| `פניות פתוחות` | Count of open inquiries | Integer | `כל מה שטרם נפתר` |
| `פניות דחופות` | Count of open inquiries with `urgency = urgent` | Integer | `דורשות טיפול מיידי` |
| `זמן טיפול ממוצע` | Mean of `resolvedAt − openedAt` over resolved inquiries, in calendar hours | One decimal + `שעות` | `לפי {n} פניות שנפתרו` |
| `שביעות רצון לקוחות` | Inquiries with a score of 4 or 5, divided by all inquiries that have a score | Whole percent | `מבוסס על {n} דירוגים` |

- **Urgent card highlight:** when the value is above 0, the card has an `--orange-500` background, navy text and a warning icon. At 0 it looks like the other cards.
- Clicking the urgent card sets the table filters to urgency = urgent and status = all open statuses, then scrolls to the table.
- When there is nothing to average, show `—` and `אין נתונים`, never `0`.
- Satisfaction counts both sources: `survey` (customer survey) and `agent_report` (representative's report). The card tooltip shows the count per source.

With the sample data in section 7.4 the cards read: **6**, **2**, **14.7 שעות**, **80%**.

### 5.3 Charts

| Chart | Title | Type | Data |
|---|---|---|---|
| A | `פניות לפי נושא` | Horizontal bars, sorted by count | All inquiries by `topic` |
| B1 (tab) | `לפי סטטוס` | Horizontal bars, in workflow order | All inquiries by `status` |
| B2 (tab) | `לפי ערוץ פנייה` | Horizontal bars, sorted by count | All inquiries by `channel` |

- One color for all bars (`--blue-500`): the labels identify the categories, so no legend is needed.
- Bars are thin (up to 20px), with 4px rounded ends, and each shows its count.
- Hover, focus or tap shows a tooltip: category, count, percent of total.
- Categories with zero inquiries stay visible with `0`.
- Each chart has a visually hidden data table for screen readers.
- Sample data: topics 4 / 3 / 3 / 2 (internet fault, router, disconnections, billing).

Table filters affect the table only. KPI cards and charts always describe the full data set.

### 5.4 Inquiries table

**Columns** (from the right): inquiry ID, customer name, subject, topic, urgency, status, channel, assigned representative, opening date.

**Search** (`חיפוש לפי מספר פנייה, שם לקוח או נושא`): partial match, case-insensitive, surrounding spaces ignored, applied 200ms after typing stops.

**Filters:**
- `סטטוס`: multi-select of the five statuses.
- `דחיפות`: multi-select of the four levels.
- Values within one filter are combined with OR; search and the two filters are combined with AND.
- `ניקוי סינון` resets everything. A result counter reads `מציג {shown} מתוך {total} פניות`.

**Sorting:** default is open before resolved, then urgency from high to low, then oldest first. Clicking a header (ID, urgency, status, date) toggles ascending and descending; urgency and status sort by their logical order, not alphabetically.

**Pagination:** 10 rows per page. Any change to search or filters returns to page 1.

**Badges** always show text, never color alone:

| Urgency | Style |
|---|---|
| `דחופה` | orange-500 background, navy text, warning icon |
| `גבוהה` | orange-050 background, orange-700 text |
| `בינונית` | blue-050 background, blue-700 text |
| `נמוכה` | white background, gray-600 text, gray-300 border |

An open urgent row also gets a 4px orange stripe on its starting (right) edge.

### 5.5 Click-to-view details

Clicking a row or card, or pressing Enter on it, opens the details panel:

1. Header: ID, subject, urgency and status badges, close button.
2. Customer: name, account number, city, phone, internet plan, router model.
3. Inquiry: topic, channel, assigned representative (or `טרם שויך`), opened, last updated, resolved.
4. Full description.
5. History timeline, newest first (`אין עדכונים עדיין` when empty).
6. Satisfaction score and its source, when present.

The panel closes with the close button, `Esc` or a click on the backdrop. Focus is trapped inside while it is open and returns to the originating row when it closes. Table filters, page and scroll position are preserved.

### 5.6 States

| State | Behavior / message |
|---|---|
| Loading | Skeleton cards, charts and rows |
| No data | `אין פניות להצגה` |
| No search results | `לא נמצאו פניות התואמות לחיפוש` + `ניקוי סינון` button |
| Load error | `טעינת הנתונים נכשלה` + `ניסיון נוסף` button |

---

## 6. Technical Approach

Recommended for a prototype: plain HTML, CSS and JavaScript (ES modules), with no build step and no chart library (the bars are HTML/CSS).

```
/index.html
/css/styles.css
/js/app.js          load, state, wiring
/js/config.js       public address of the Worker
/js/metrics.js      KPI and chart calculations (pure functions)
/js/charts.js       bar charts and tabs
/js/labels.js       Hebrew labels for enum values
/js/dom.js          shared helpers for elements and dates
/js/table.js        search, filter, sort, pagination
/js/details.js      details panel
/assets/logo.svg
/assets/favicon.svg
/data/inquiries.json    sample data (not read by the site)
/worker/worker.js       Cloudflare Worker that reads Airtable
/README.md, /SPEC.md, /Practice.md
```

- Serve the project root over a local web server on port 8080 or 8001; the Worker allows only these two local addresses and the published site.
- Insert data values with `textContent`, not `innerHTML`.
- Keep customer names and phone numbers out of URLs and console logs.
- Target: latest Chrome, Edge, Firefox and Safari; usable within 2 seconds with 500 inquiries.

### 6.1 Data source

`Browser → Cloudflare Worker → Airtable table "Inquiries"`

- The Airtable token is read-only and is stored, with the base ID, as a Worker secret (`AIRTABLE_TOKEN`, `AIRTABLE_BASE_ID`). It never appears in the code, the repository or the browser.
- The site is public and so is the Worker's address: **anyone can read the rows it returns.** The table must hold invented data only. Restricting origins stops other web pages from reading the reply, not direct requests.
- The Worker returns only the fields listed in section 7.5, so other columns are not exposed.
- It reads all pages of the table and keeps the result for 60 seconds.
- `meta.generatedAt` is the time the table was read.
- A row that cannot be shown is left out and listed in `meta.skipped` (ID and field names, no values), and the dashboard says how many were left out.

### 6.2 Accessibility

WCAG 2.1 AA: semantic landmarks and a real `<table>`, full keyboard operation, visible 2px `--blue-500` focus ring, `aria-sort` on sortable headers, result count announced through `aria-live="polite"`, and `prefers-reduced-motion` respected.

---

## 7. Mock Data

### 7.1 Schema (JSON Schema 2020-12)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["meta", "inquiries"],
  "properties": {
    "meta": {
      "type": "object",
      "required": ["company", "generatedAt"],
      "properties": {
        "company": { "type": "string" },
        "generatedAt": { "type": "string", "format": "date-time" }
      }
    },
    "inquiries": { "type": "array", "items": { "$ref": "#/$defs/inquiry" } }
  },
  "$defs": {
    "inquiry": {
      "type": "object",
      "additionalProperties": false,
      "required": ["id", "customer", "subject", "description", "topic", "urgency", "status",
                   "channel", "assignedRep", "openedAt", "updatedAt", "resolvedAt",
                   "satisfaction", "history"],
      "properties": {
        "id": { "type": "string", "pattern": "^RZ-\\d{4}-\\d{5}$" },
        "customer": {
          "type": "object",
          "required": ["name", "accountId", "phone", "city", "plan", "routerModel"],
          "properties": {
            "name": { "type": "string", "minLength": 1 },
            "accountId": { "type": "string", "pattern": "^C-\\d{5}$" },
            "phone": { "type": "string" },
            "city": { "type": "string" },
            "plan": { "type": "string" },
            "routerModel": { "type": "string" }
          }
        },
        "subject": { "type": "string", "minLength": 1, "maxLength": 80 },
        "description": { "type": "string" },
        "topic": { "enum": ["internet_fault", "router", "billing", "disconnections"] },
        "urgency": { "enum": ["low", "medium", "high", "urgent"] },
        "status": { "enum": ["new", "in_progress", "waiting_customer", "technician_scheduled", "resolved"] },
        "channel": { "enum": ["phone", "whatsapp", "chat", "email"] },
        "assignedRep": {
          "type": ["object", "null"],
          "required": ["id", "name"],
          "properties": { "id": { "type": "string" }, "name": { "type": "string" } }
        },
        "openedAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" },
        "resolvedAt": { "type": ["string", "null"], "format": "date-time" },
        "satisfaction": {
          "type": ["object", "null"],
          "required": ["score", "source"],
          "properties": {
            "score": { "type": "integer", "minimum": 1, "maximum": 5 },
            "source": { "enum": ["survey", "agent_report"] }
          }
        },
        "history": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["at", "by", "text"],
            "properties": {
              "at": { "type": "string", "format": "date-time" },
              "by": { "type": "string" },
              "text": { "type": "string" }
            }
          }
        }
      }
    }
  }
}
```

**Rules the schema does not express:** IDs are unique; `resolvedAt` is set if and only if `status` is `resolved`, and is not earlier than `openedAt`; `satisfaction` appears only on resolved inquiries.

### 7.2 Enum labels

| Field | Value → Hebrew label |
|---|---|
| `topic` | `internet_fault` תקלת אינטרנט · `router` נתב · `billing` חיוב · `disconnections` ניתוקים |
| `urgency` | `low` נמוכה · `medium` בינונית · `high` גבוהה · `urgent` דחופה |
| `status` (workflow order) | `new` חדשה · `in_progress` בטיפול · `waiting_customer` ממתינה ללקוח · `technician_scheduled` תואם טכנאי · `resolved` נפתרה |
| `channel` | `phone` טלפון · `whatsapp` וואטסאפ · `chat` צ'אט באתר · `email` דוא"ל |
| `satisfaction.source` | `survey` סקר לקוחות · `agent_report` דיווח נציג |

### 7.3 Sample inquiry numbers

Format `RZ-YYYY-NNNNN`. The sample set runs from `RZ-2026-00230` to `RZ-2026-00241`.

### 7.4 Sample data (`data/inquiries.json`)

```json
{
  "meta": { "company": "רציף", "generatedAt": "2026-12-22T12:00:00+02:00" },
  "inquiries": [
    {
      "id": "RZ-2026-00241",
      "customer": { "name": "נועה ברק", "accountId": "C-50318", "phone": "050-000-0001", "city": "חיפה", "plan": "סיבים 600", "routerModel": "RZ-Fiber X2" },
      "subject": "אין חיבור לאינטרנט מהבוקר", "description": "נורית ה-PON בנתב מהבהבת באדום. הפעלה מחדש לא עזרה. הלקוח/ה עובד/ת מהבית.",
      "topic": "internet_fault", "urgency": "urgent", "status": "in_progress", "channel": "phone",
      "assignedRep": { "id": "rep-01", "name": "דניאל כהן" },
      "openedAt": "2026-12-22T08:15:00+02:00", "updatedAt": "2026-12-22T09:00:00+02:00", "resolvedAt": null, "satisfaction": null,
      "history": [
        { "at": "2026-12-22T08:20:00+02:00", "by": "דניאל כהן", "text": "בוצע אתחול מרחוק ללא הצלחה." },
        { "at": "2026-12-22T09:00:00+02:00", "by": "דניאל כהן", "text": "נפתחה בדיקה מול צוות התשתית." }
      ]
    },
    {
      "id": "RZ-2026-00240",
      "customer": { "name": "אורי לוי", "accountId": "C-41277", "phone": "050-000-0002", "city": "באר שבע", "plan": "סיבים 1000", "routerModel": "RZ-Fiber X2" },
      "subject": "ניתוקים כל כמה דקות", "description": "החיבור נופל שוב ושוב מאז אתמול אחר הצהריים, גם בכבל רשת.",
      "topic": "disconnections", "urgency": "urgent", "status": "technician_scheduled", "channel": "whatsapp",
      "assignedRep": { "id": "rep-02", "name": "מיכל אברהם" },
      "openedAt": "2026-12-21T17:40:00+02:00", "updatedAt": "2026-12-22T08:30:00+02:00", "resolvedAt": null, "satisfaction": null,
      "history": [
        { "at": "2026-12-22T08:30:00+02:00", "by": "מיכל אברהם", "text": "תואם טכנאי ל-23.12 בין 08:00 ל-10:00." }
      ]
    },
    {
      "id": "RZ-2026-00239",
      "customer": { "name": "תמר פרץ", "accountId": "C-38802", "phone": "050-000-0003", "city": "רחובות", "plan": "סיבים 300", "routerModel": "RZ-Home 5" },
      "subject": "ה-Wi-Fi לא מגיע לחדר השינה", "description": "קליטה חלשה בחדרים המרוחקים מהנתב. מבקשים המלצה על מגדיל טווח.",
      "topic": "router", "urgency": "medium", "status": "new", "channel": "chat",
      "assignedRep": null,
      "openedAt": "2026-12-22T10:05:00+02:00", "updatedAt": "2026-12-22T10:05:00+02:00", "resolvedAt": null, "satisfaction": null,
      "history": []
    },
    {
      "id": "RZ-2026-00238",
      "customer": { "name": "יוסף חדד", "accountId": "C-29145", "phone": "050-000-0004", "city": "נתניה", "plan": "סיבים 600", "routerModel": "RZ-Home 5" },
      "subject": "חיוב כפול בחשבונית דצמבר", "description": "מופיעים שני חיובים על אותה חבילה.",
      "topic": "billing", "urgency": "low", "status": "waiting_customer", "channel": "email",
      "assignedRep": { "id": "rep-03", "name": "רוני שפירא" },
      "openedAt": "2026-12-20T11:20:00+02:00", "updatedAt": "2026-12-21T12:00:00+02:00", "resolvedAt": null, "satisfaction": null,
      "history": [
        { "at": "2026-12-21T12:00:00+02:00", "by": "רוני שפירא", "text": "נשלחה בקשה לצילום דף החיוב." }
      ]
    },
    {
      "id": "RZ-2026-00237",
      "customer": { "name": "שירה מזרחי", "accountId": "C-61530", "phone": "050-000-0005", "city": "ירושלים", "plan": "סיבים 1000", "routerModel": "RZ-Fiber X2" },
      "subject": "מהירות גלישה נמוכה מאוד", "description": "בדיקת מהירות מראה כ-40 מגה במקום 1000.",
      "topic": "internet_fault", "urgency": "high", "status": "in_progress", "channel": "phone",
      "assignedRep": { "id": "rep-01", "name": "דניאל כהן" },
      "openedAt": "2026-12-21T09:30:00+02:00", "updatedAt": "2026-12-21T14:10:00+02:00", "resolvedAt": null, "satisfaction": null,
      "history": []
    },
    {
      "id": "RZ-2026-00236",
      "customer": { "name": "אמיר נסאר", "accountId": "C-47009", "phone": "050-000-0006", "city": "נצרת", "plan": "סיבים 600", "routerModel": "RZ-Home 5" },
      "subject": "ניתוקים בשעות הבוקר", "description": "החיבור מתנתק בין 07:00 ל-08:00 כמעט בכל יום.",
      "topic": "disconnections", "urgency": "high", "status": "new", "channel": "phone",
      "assignedRep": null,
      "openedAt": "2026-12-22T07:50:00+02:00", "updatedAt": "2026-12-22T07:50:00+02:00", "resolvedAt": null, "satisfaction": null,
      "history": []
    },
    {
      "id": "RZ-2026-00235",
      "customer": { "name": "ליאת גולן", "accountId": "C-33418", "phone": "050-000-0007", "city": "מודיעין", "plan": "סיבים 300", "routerModel": "RZ-Home 5" },
      "subject": "איפוס סיסמת Wi-Fi", "description": "הסיסמה נשכחה לאחר החלפת מכשיר.",
      "topic": "router", "urgency": "medium", "status": "resolved", "channel": "whatsapp",
      "assignedRep": { "id": "rep-02", "name": "מיכל אברהם" },
      "openedAt": "2026-12-19T10:00:00+02:00", "updatedAt": "2026-12-19T14:00:00+02:00", "resolvedAt": "2026-12-19T14:00:00+02:00",
      "satisfaction": { "score": 5, "source": "survey" },
      "history": []
    },
    {
      "id": "RZ-2026-00234",
      "customer": { "name": "איתי רוזן", "accountId": "C-52761", "phone": "050-000-0008", "city": "תל אביב", "plan": "סיבים 600", "routerModel": "RZ-Fiber X2" },
      "subject": "בירור על עליית מחיר", "description": "המחיר החודשי עלה בתום תקופת המבצע.",
      "topic": "billing", "urgency": "medium", "status": "resolved", "channel": "phone",
      "assignedRep": { "id": "rep-03", "name": "רוני שפירא" },
      "openedAt": "2026-12-18T09:00:00+02:00", "updatedAt": "2026-12-19T09:00:00+02:00", "resolvedAt": "2026-12-19T09:00:00+02:00",
      "satisfaction": { "score": 4, "source": "survey" },
      "history": []
    },
    {
      "id": "RZ-2026-00233",
      "customer": { "name": "מאיה דהן", "accountId": "C-44890", "phone": "050-000-0009", "city": "אשדוד", "plan": "סיבים 1000", "routerModel": "RZ-Fiber X2" },
      "subject": "ניתוק מלא בעסק ביתי", "description": "אין אינטרנט כלל, מסוף הסליקה מושבת.",
      "topic": "internet_fault", "urgency": "urgent", "status": "resolved", "channel": "phone",
      "assignedRep": { "id": "rep-01", "name": "דניאל כהן" },
      "openedAt": "2026-12-18T13:00:00+02:00", "updatedAt": "2026-12-18T19:00:00+02:00", "resolvedAt": "2026-12-18T19:00:00+02:00",
      "satisfaction": { "score": 5, "source": "agent_report" },
      "history": []
    },
    {
      "id": "RZ-2026-00232",
      "customer": { "name": "עומר ביטון", "accountId": "C-27604", "phone": "050-000-0010", "city": "פתח תקווה", "plan": "סיבים 300", "routerModel": "RZ-Home 5" },
      "subject": "ניתוקים בזמן שיחות וידאו", "description": "שיחות וידאו נקטעות מספר פעמים בשעה.",
      "topic": "disconnections", "urgency": "high", "status": "resolved", "channel": "chat",
      "assignedRep": { "id": "rep-02", "name": "מיכל אברהם" },
      "openedAt": "2026-12-17T08:00:00+02:00", "updatedAt": "2026-12-18T10:00:00+02:00", "resolvedAt": "2026-12-18T10:00:00+02:00",
      "satisfaction": { "score": 2, "source": "survey" },
      "history": []
    },
    {
      "id": "RZ-2026-00231",
      "customer": { "name": "הדס וקנין", "accountId": "C-58123", "phone": "050-000-0011", "city": "כפר סבא", "plan": "סיבים 600", "routerModel": "RZ-Home 5" },
      "subject": "בקשה להחלפת נתב ישן", "description": "הנתב מתחמם ונדרש אתחול תכוף.",
      "topic": "router", "urgency": "low", "status": "resolved", "channel": "email",
      "assignedRep": { "id": "rep-03", "name": "רוני שפירא" },
      "openedAt": "2026-12-16T15:00:00+02:00", "updatedAt": "2026-12-17T09:00:00+02:00", "resolvedAt": "2026-12-17T09:00:00+02:00",
      "satisfaction": { "score": 4, "source": "survey" },
      "history": []
    },
    {
      "id": "RZ-2026-00230",
      "customer": { "name": "גיא אלון", "accountId": "C-36652", "phone": "050-000-0012", "city": "הרצליה", "plan": "סיבים 1000", "routerModel": "RZ-Fiber X2" },
      "subject": "אתרים מסוימים לא נטענים", "description": "חלק מהאתרים לא נפתחים מהרשת הביתית.",
      "topic": "internet_fault", "urgency": "medium", "status": "resolved", "channel": "whatsapp",
      "assignedRep": { "id": "rep-01", "name": "דניאל כהן" },
      "openedAt": "2026-12-15T10:00:00+02:00", "updatedAt": "2026-12-15T20:00:00+02:00", "resolvedAt": "2026-12-15T20:00:00+02:00",
      "satisfaction": null,
      "history": []
    }
  ]
}
```

---

### 7.5 Airtable columns

All columns are text. Names ignore case and underscores, so `customer_accountId` and `customer_account_id` are the same.

| Column | Content |
|---|---|
| `id`, `subject`, `customer_name` | Required |
| `topic`, `urgency`, `status`, `channel` | Required, the English values of section 7.2 |
| `openedAt` | Required, ISO 8601 with time zone, e.g. `2026-12-22T08:15:00+02:00` |
| `resolvedAt` | Same format; required when `status` is `resolved` |
| `updatedAt` | Same format; defaults to `openedAt` |
| `description`, `customer_accountId`, `customer_phone`, `customer_city`, `customer_plan`, `customer_routerModel` | Optional |
| `assignedRep_id`, `assignedRep_name` | Optional; no name means unassigned |
| `satisfaction_score`, `satisfaction_source` | Optional; 1 to 5, and `survey` or `agent_report` |
| `history` | Optional; a JSON array of `{at, by, text}` |

---

## 8. Acceptance Criteria

1. All visible and screen-reader text is Hebrew, and the layout is RTL at every breakpoint.
2. At 360px, 768px and 1440px there is no horizontal page scroll and no overlapping content.
3. With the sample data the KPI cards read 6, 2, 14.7 hours and 80%.
4. Chart A reads 4 internet fault, 3 router, 3 disconnections, 2 billing. Status reads 2 new, 2 in progress, 1 waiting, 1 technician, 6 resolved. Channel reads 5 phone, 3 WhatsApp, 2 chat, 2 email.
5. Searching `00237` returns exactly one inquiry; searching `ניתוקים` returns those whose subject contains the word.
6. Filtering by urgency `דחופה` and status `נפתרה` returns exactly `RZ-2026-00233`.
7. Every row opens its details by mouse, touch and keyboard.
8. Text contrast meets WCAG AA, and white text never appears on `--orange-500`.
9. The data file validates against the schema in section 7.1.
