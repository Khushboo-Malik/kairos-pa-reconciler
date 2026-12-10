# Pre-Submission Evidence Conflict Checker

> **Live Demo:** https://khushboo-malik.github.io/kairos-pa-reconciler/

> **Unofficial concept by Khushboo Malik for Kairos Health.** Built with synthetic sample data only (no real PHI or live payer credentials).

> I was reading Kairos Health's HealthOpsBench paper and noticed how conflicting details across charts, insurance cards, and notes often trip up prior auth runs. So I built a quick prototype of a pre-submission evidence conflict checker that flags mismatches and reconciles them before submission. It runs on synthetic sample data. Would love to hear what you think!

## What It Does
- Surfaces side-by-side discrepancies across EHR charts, scanned insurance cards, neurology progress notes, pharmacy fax logs, and payer remittance/portal records before an agent submits a prior authorization or claim appeal.
- Classifies each mismatch as a submission **Blocker** or **Warning**, highlights the recommended authoritative source, and blocks submission until blockers are reconciled.
- Generates a **Reconciled Summary**, a **Structured Packet JSON** payload (with masked credentials), and an **Eval Check Trace** showing which silent agent failure modes were caught.

## Synthetic Sample Cases Included
1. **`PA-2026-0412` — Prior Auth (Payer Portal):** MRI Brain w/ & w/o Contrast (`CPT 70553`) — patient vs. spouse subscriber mismatch, missing conservative therapy dates buried in an older progress note, and facility ZIP drift.
2. **`PA-2026-0419` — Prior Auth (Fax / Step Therapy):** Erenumab / Aimovig 70mg — ICD-10 specificity conflict (`G43.909` vs. `G43.709`) and incomplete EHR med list vs. faxed pharmacy fill history.
3. **`CLM-2026-0881` — Claim Denial Review:** EMG/NCS (`CPT 95886, 95910`) — `CO-197` denial vs. clinic fax approval `PA-••••8842` and group vs. individual rendering NPI mismatch.

## Run Locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel
Import the repository on Vercel with default Next.js settings (`npm run build`). No environment variables or database required.
