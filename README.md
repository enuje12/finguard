# FinGuard: UPI Payment Failure & Resolution Companion

**[Live demo](https://finguard-sigma.vercel.app/)** · **[Full case study](#)** · **[One-page case study](#)**

FinGuard helps people understand what happened when a UPI payment fails, times out, or is debited without reaching the merchant. It translates technical failure states into a plain-English resolution timeline, adds RBI turnaround-time context, and connects complaint tracking to an operations triage queue.

It never touches funds and never asks for a UPI PIN, OTP, card number or bank password.

> **Portfolio project.** This is an informational prototype built to demonstrate product thinking. It is not affiliated with NPCI, RBI, any bank or any PSP. It does not process payments, verify live transactions or submit real disputes.

![Resolution Centre](./screenshots/resolution-centre.png)
*Add screenshots here: Resolution Centre, Ops Queue, Dashboard.*

## Why I built this

When a UPI payment goes wrong, users see a generic "Processing" label or a cryptic code like U30 or RB. They retry too early, contact support through several channels, and cannot track complaints across apps. Support teams, in turn, lack a consistent way to triage cases by SLA ageing.

I wanted to explore a lightweight companion that explains debit state clearly and makes complaint resolution visible, without becoming another payment app. The full reasoning, prioritisation and trade-offs are in the [case study](#).

## Features

| Module | What it does |
|---|---|
| **Ecosystem Dashboard** | Supported aggregate KPIs (volume, value, average ticket, participating banks) with period filters and charts |
| **Transaction Explorer** | 150 synthetic transactions with search, multi-filter, sort and pagination |
| **Resolution Centre** | Five-stage timeline showing debit and reversal state, reason code, RBI turnaround context, and a stage simulator |
| **Complaint Creation** | Raise a complaint linked to a non-successful transaction, with validation and a generated `FG-CMP-XXXX` ID |
| **Complaint Tracking** | Elapsed hours, ops notes, and an Escalate action once a complaint reaches the SLA threshold (24h by default) |
| **Ops Queue** | Filter by status, add notes, and Review, Escalate or Resolve |
| **Analytics & Insights** | Period-over-period insights alongside simulated ops metrics, kept separate |
| **CSV Import & Schema Mapping** | Upload a CSV, map custom headers, detect missing, duplicate and invalid rows, and export |
| **Data Sources & Methodology** | Provenance status, KPI formulas and validation audit counts |

## How the Resolution Centre decides

The logic is deliberately rule-based, so every message can be traced to a state.

| Situation | Example code | What FinGuard tells the user |
|---|---|---|
| Failed, not debited | ZM | Money never left the account; no dispute needed |
| Pending or timed out | RB | Final state is still settling; follow the timeline before retrying |
| Debited, not credited | U30, UT1 | Auto-reversal expected; RBI T+1 shown as context, not a guarantee; raise a complaint if delayed |
| Any open complaint aged 24h or more | n/a | Escalation becomes available (threshold is configurable) |

## Data and limitations

Please read this before interpreting any numbers in the app. FinGuard keeps three kinds of data strictly apart.

1. **Public aggregate reference sample.** Modelled on NPCI UPI Product Statistics (August 2024 to March 2025). It is labelled **unverified** in the app until the original source file is imported and checked. Public monthly reports do not publish decline or reversal rates, so FinGuard does not display them.
2. **Regulatory reference.** RBI Circular RBI/2019-20/67 on turnaround time for failed transactions. It is used as policy context only, never as a dataset, and is not presented as a universal refund guarantee.
3. **Synthetic demonstration data.** 150 transactions (`UPI-DEMO-10001` to `UPI-DEMO-10150`) and 16 complaints (`FG-CMP-4001` to `FG-CMP-4016`), marked with amber **SYNTHETIC DEMONSTRATION DATA** badges. They are never blended into ecosystem metrics and say nothing about real-world failure rates.

Other limitations:

- No live integration with UPI, PSPs or banks.
- Data is stored in the browser's LocalStorage, so it is single-user and not synchronised. Settings includes a one-click reset.
- The role switcher is a demo control, not real authentication.
- Personas, journey emotions, RICE scores and the proposed A/B test (EXP-01) are hypotheses. No user research has been run yet.

## Tech stack

React · TypeScript · Vite · Tailwind CSS · Recharts · PapaParse · LocalStorage · Vercel

## Run locally

```bash
git clone <your-repo-url>
cd <your-repo-folder>
npm install
npm run dev
```

Then open the local URL that Vite prints (usually `http://localhost:5173`).

To try the import feature without your own file, use **Load Sample CSV** in the CSV Import view.

## Roadmap

- **Phase 1 (done):** working prototype with the modules above.
- **Phase 2 (proposed):** moderated user testing of the five-stage timeline against a basic status screen, better complaint filters, and notification concepts.
- **Phase 3 (future):** verified read-only bank and PSP integrations, subject to partnerships and compliance, and expansion to other payment rails.

## Author

**[Your name]** · [LinkedIn](#) · [Portfolio](#) · [Email](#)

## License

[MIT](./LICENSE)
