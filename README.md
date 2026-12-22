# רציף (Ratzif): Customer Service Dashboard

## Overview

A customer service dashboard for "רציף", a **fictional** internet service provider. It brings customer inquiries about connectivity problems and technical faults into one place, so a service team can see the current load, spot patterns and open the details of any inquiry.

The planned interface is in Hebrew, right-to-left, and works on both mobile and desktop.

**Current status:** specification stage. There is no dashboard code yet, so there is nothing to run.

## Features

### Existing

None yet. This section is updated as each feature is approved.

### Planned for version 1

| Feature | What it does | Spec section |
|---|---|---|
| KPI cards | Open inquiries, urgent inquiries, average handling time, customer satisfaction | 5.2 |
| Charts | Inquiries by topic, and by status or communication channel | 5.3 |
| Inquiries table | Search, filtering by status and urgency, sorting, pagination | 5.4 |
| Inquiry details | A panel that opens on click, with customer details and history | 5.5 |

Version 1 is read-only, with no login and no backend.

## Dummy Data

- **Everything is invented:** the company, customers, representatives and inquiries. Phone numbers are placeholders.
- **Location:** the data is currently in [SPEC.md](SPEC.md), section 7.4. The plan is to move it to `data/inquiries.json`.
- **Contents:** 12 inquiries, `RZ-2026-00230` to `RZ-2026-00241`.
- **Fixed reference time:** 22.12.2026, 12:00 (Israel time). The data does not update.
- **Expected KPI values:** 6 open, 2 urgent, 14.7 hours average handling time, 80% satisfaction.

Do not add real customer details to this data.

## Documentation

- [SPEC.md](SPEC.md): product and technical specification
- [Practice.md](Practice.md): working guidelines
