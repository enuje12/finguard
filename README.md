
# FinGuard | UPI Payment Failure & Resolution Companion

**Making failed UPI transactions easier to understand, track and resolve.**

FinGuard is a fintech product designed to reduce uncertainty around failed UPI payments through transaction-status clarity, guided complaint resolution and operational visibility for Payment Operations teams.


<p align="center">
  <a href="https://finguard-sigma.vercel.app/">
     <strong>Live Demo</strong>
  </a>
  &nbsp; | &nbsp;
  <a href="docs/FinGuard_PRD.pdf">Product PRD</a>
  &nbsp; | &nbsp;
  <a href="docs/FinGuard_Case_Study.pdf">Case Study</a>
</p>

<p align="center">
  <img src="screenshots/exec-dashboard.png" width="100%" alt="FinGuard Executive Dashboard"/>
</p>

---

## 01. Product Overview

When a UPI payment fails after money leaves a user's account, users are often left wondering:

- Was the money actually debited?
- Will the amount be reversed?
- How long should the resolution take?
- Where should a complaint be raised?

FinGuard addresses these problems through a unified resolution experience connecting transaction guidance, complaint management and Payment Operations workflows.

**Product Vision:** Build a trustworthy resolution companion that helps users understand what happened without accessing bank accounts or moving funds.

## 02. The Problem

| Problem | User / Business Impact |
|---|---|
| Transaction status ambiguity | Users struggle to distinguish payment failure from debit and reversal states. |
| Refund uncertainty | Users lack clarity on applicable resolution timelines. |
| Duplicate complaints | Users raise multiple complaints across different channels. |
| Fragmented operations | Payment Ops teams struggle to track complaint ageing and escalations. |
| Unreliable information | Mixing public statistics with synthetic records can mislead users. |

## 03. Product Solution

FinGuard brings together six core capabilities:

| Feature | Description |
|---|---|
| Resolution Centre | Five-stage transaction timeline with debit and reversal guidance. |
| Transaction Explorer | Separate views for public NPCI aggregates and synthetic demonstration records. |
| AI Reason-Code Explainer | Gemini-powered explanations with rule-based safety checks. |
| Complaint Management | Centralised complaint submission and tracking. |
| Payment Ops Queue | Complaint triage, status updates and 24-hour escalation flags. |
| Executive Dashboard | Payment network insights and operational visibility. |

## 04. Product Experience

### 01. Executive Payment Dashboard

Provides an overview of payment network aggregates and reporting insights, with clear separation between public and demonstration data.

![Executive Dashboard](screenshots/exec-dashboard.png)

### 02. Transaction & Cohort Explorer

Allows users to explore public aggregate reporting periods separately from synthetic demonstration transactions.

![Transaction Explorer](screenshots/transc-explorer.png)

### 03. Transaction Resolution Centre

Transforms confusing transaction statuses into a five-stage resolution timeline, helping users understand debit status, reversal progress and recommended next steps.

![Resolution Centre](screenshots/resolution-centre.png)

### 04. AI Reason-Code Explainer

Uses Gemini to explain transaction reason codes in plain language. Rule-based checks run before AI invocation, and deterministic guidance remains available when AI is unavailable or transaction data is inconsistent.

![AI Explainer](screenshots/ai-explainer.png)

### 05. Payment Operations Queue

Provides an operational interface to review complaints, update resolution statuses and identify tickets requiring escalation after 24 hours.

![Payment Operations Queue](screenshots/ops-queue.png)

## 05. Product Management & Decision Making

The product was developed through an end-to-end product workflow covering problem definition, feature prioritisation, requirements, implementation and validation.

### Feature Prioritisation — RICE Framework

Evaluated eight product opportunities using:

**RICE Score = Reach × Impact × Confidence ÷ Effort**

| Decision | Features |
|---|---|
| MVP | Resolution Timeline, Complaint Logger, Ops Queue, Executive Dashboard |
| Fast-follow | AI Explainer, CSV Import & Mapping |
| Deferred | SMS / Email Alerts |
| Not pursuing | Live Bank Account Synchronisation |

The decision to avoid live bank synchronisation kept the MVP focused while reducing privacy, security and compliance risks.

### Key Product Deliverables

- Product Requirements Document (PRD)
- User personas and problem definition
- User stories and functional requirements
- RICE prioritisation framework
- Product workflows and resolution journey
- Success metrics and measurement framework
- Risk assessment and mitigation strategy

## 06. Responsible AI Architecture

FinGuard follows a rule-first AI approach:

1. Validate transaction data for consistency.
2. If checks pass, invoke Gemini to explain the reason code.
3. If checks fail, skip AI and show rule-based guidance.
4. If AI is unavailable, retain deterministic resolution guidance.

**Core Principle:** AI explains transaction information; it never independently confirms refunds, debits or successful reversals.

## 07. Validation & Success Metrics

Testing with eight users identified confusion around payment failures and informed the addition of a guardrailed Gemini explainer.

A proposed 50/50 A/B experiment compares the existing transaction-detail experience with a five-stage timeline, RBI context and AI explanations.

**North Star Metric:** Documented Issue Resolution Rate — the share of reported issues with a clear, recorded resolution within the SLA.

| Metric | Proposed Target |
|---|---:|
| Documented Issue Resolution Rate | ≥90% within 24 hours |
| Lookup Journey Completion Rate | ≥80% |
| Duplicate Complaint Rate | ≤5% |
| AI Safety Violation Rate | 0% |
| Mean Time to Resolution | ≤18 hours |

*These are proposed launch targets, not measured production outcomes. They are intended to be validated during a pilot.*

## 08. Roadmap & Next Steps

- Conduct 5–8 additional user interviews to validate personas.
- Run a pilot and recalibrate success metrics after four weeks.
- Finalise the PSP / bank partnership model.
- Evaluate SLA differentiation across P2P and merchant payments.
- Explore notification capabilities in a future release.

## 09. Product Documentation

| Document | Description |
|---|---|
| [Product Requirements Document (PRD)](docs/FinGuard_PRD.pdf) | Objectives, personas, requirements, prioritisation, metrics and risks. |
| [Product Case Study](docs/FinGuard_Case_Study.pdf) | Problem analysis, product decisions, AI safety, validation and roadmap. |

## 10. Technology Stack

- **Frontend:** React 18, Vite
- **Styling:** Tailwind CSS
- **Visualisation:** Recharts
- **AI Integration:** Google Gemini API
- **Deployment:** Vercel

## 11. Scope & Limitations

FinGuard is an independently developed MVP prototype, not a live payment-processing application.

- Does not connect to bank accounts or access live UPI transactions.
- Does not initiate payments, transfers or reversals.
- Does not collect PINs, OTPs, CVVs or passwords.
- Keeps public NPCI aggregates separate from synthetic demonstration data.
- Does not send personal transaction data to the AI explainer.

---

## About the Project

| Detail | Information |
|---|---|
| Project | FinGuard |
| Role | Product Management, Design, Engineering & QA |
| Ownership | Independently conceived and developed |
| Release | v1.0 MVP Prototype |
| Date | December 2026 |

**FinGuard demonstrates end-to-end product ownership — from identifying a customer problem and making prioritisation trade-offs to translating requirements into a functional product prototype.**
