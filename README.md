# רציף (Ratzif): Customer Service Dashboard

## Overview

A customer service dashboard for "רציף", a **fictional** internet service provider. It brings customer inquiries about connectivity problems and technical faults into one place, so a service team can see the current load, spot patterns and open the details of any inquiry.

The planned interface is in Hebrew, right-to-left, and works on both mobile and desktop.

**Current status:** all version 1 features are built. The data now comes from Airtable.

## Run it

Published site: <https://michals7364.github.io/ratzif-dashboard/>

The data comes from the Cloudflare Worker named in [js/config.js](js/config.js). To run locally, start a server from the project's root folder:

```
python -m http.server 8080 --bind 127.0.0.1
```

Then open <http://localhost:8080/>.

## Features

### Existing

- **Header:** logo, title and the date the data is correct to.
- **KPI cards:**
  - Open inquiries: everything not yet resolved.
  - Urgent inquiries: open inquiries at the highest urgency, highlighted in orange when there are any.
  - Average handling time: from opening to resolution, over resolved inquiries.
  - Customer satisfaction: share of ratings that are 4 or 5. Hover, tap or focus the card to see the count per source.
  - Loading, no-data and load-error states, the last with a retry button.
  - Four cards in a row on desktop, two by two on smaller screens.

- **Charts:**
  - Inquiries by topic.
  - Inquiries by status or by communication channel, switched with tabs.
  - Hover, tap or focus a bar to see its count and share of the total.
  - A hidden data table for screen readers.
  - Side by side on desktop, stacked on smaller screens.

- **Inquiries table:**
  - Search by inquiry number, customer name or subject.
  - Filtering by status and urgency, with more than one value in each.
  - Sorting by number, urgency, status or opening date.
  - Ten rows per page.
  - Open urgent inquiries are marked with an orange stripe.
  - Clicking the urgent KPI card filters the table to open urgent inquiries.
  - A card list and a bottom sheet for filters on phones.

- **Inquiry details:**
  - Opens by clicking a row or card, or pressing Enter on it.
  - Shows the customer, the inquiry, its description, the handling history and the satisfaction rating.
  - Closes with the close button, Esc or a click outside, and returns to the same place in the list.
  - A side panel on desktop and tablet, full screen on phones.

Version 1 is read-only, with no login.

## Data source

The browser asks a Cloudflare Worker, and the Worker reads the Airtable table `Inquiries`. The columns are listed in [SPEC.md](SPEC.md), section 7.5.

### Setting up the Worker

1. In the Cloudflare dashboard, open **Workers & Pages**, **Create application**, **Start with Hello World!**, and name the Worker `ratzif-api`.
2. Edit its code, replace everything with [worker/worker.js](worker/worker.js), and deploy.
3. Under the Worker's **Settings**, **Runtime variables and secrets**, select **Add variable** and add `AIRTABLE_TOKEN` and `AIRTABLE_BASE_ID`, both marked **Secret**. Deploy.
4. Put the Worker's address in `js/config.js`.

**Never write the token in any file of this repository.** The Worker's address is public, so anyone can read the table through it: keep invented data only.

## Dummy Data

- **Everything is invented:** the company, customers, representatives and inquiries. Phone numbers are placeholders.
- **Location:** the Airtable table. [data/inquiries.json](data/inquiries.json) is the original sample, which the site no longer reads. Its schema is in [SPEC.md](SPEC.md), section 7.1.
- **Contents:** 12 inquiries, `RZ-2026-00230` to `RZ-2026-00241`.
- **Date on screen:** the time the table was last read.
- **Expected KPI values for the sample:** 6 open, 2 urgent, 14.7 hours average handling time, 80% satisfaction.

Do not add real customer details to this data.

## Folder structure

```
index.html   the dashboard page
css/         styles
js/          scripts
assets/      logo and favicon
data/        sample data
worker/      Cloudflare Worker
*.md         documentation
```

## Documentation

- [SPEC.md](SPEC.md): product and technical specification
- [Practice.md](Practice.md): working guidelines
