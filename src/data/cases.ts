export type ConflictSeverity = "blocker" | "warning";

export type ResolutionChoice = "a" | "b";

export interface ConflictSource {
  label: string;
  document: string;
  timestamp: string;
  value: string;
  snippet: string;
}

export interface EvidenceConflict {
  id: string;
  field: string;
  severity: ConflictSeverity;
  recommended: ResolutionChoice;
  rationale: string;
  evalCheck: string;
  sourceA: ConflictSource;
  sourceB: ConflictSource;
}

export interface NeurologyCase {
  id: string;
  taskCategory: string;
  channel: string;
  patientName: string;
  dob: string;
  memberId: string;
  payerName: string;
  procedureOrDrug: string;
  cptOrNdc: string;
  clinicName: string;
  conflicts: EvidenceConflict[];
  baseSummary: Record<string, string>;
}

export const PROTOTYPE_NOTE =
  "I was reading Kairos Health's HealthOpsBench paper and noticed how conflicting details across charts, insurance cards, and notes often trip up prior auth runs. So I built a quick prototype of a pre-submission evidence conflict checker that flags mismatches and reconciles them before submission. It runs on synthetic sample data. Would love to hear what you think!";

export const NEUROLOGY_CASES: NeurologyCase[] = [
  {
    id: "PA-2026-0412",
    taskCategory: "Prior Auth (Payer Portal)",
    channel: "Payer Portal Submission",
    patientName: "Elena Miller",
    dob: "1984-05-18 (Synthetic)",
    memberId: "MEM-••••4821",
    payerName: "Pacific Shield Health Plan",
    procedureOrDrug: "MRI Brain w/ & w/o Contrast",
    cptOrNdc: "CPT 70553",
    clinicName: "Bayview Outpatient Neurology",
    baseSummary: {
      caseId: "PA-2026-0412",
      patient: "Elena Miller",
      memberId: "MEM-••••4821",
      payer: "Pacific Shield Health Plan",
      serviceRequested: "MRI Brain w/ & w/o Contrast (CPT 70553)",
      orderingProvider: "Dr. Hannah Sato, MD (Neurology)",
    },
    conflicts: [
      {
        id: "c1-subscriber",
        field: "Policy Subscriber & Relationship",
        severity: "blocker",
        recommended: "b",
        rationale:
          "Payer portals reject eligibility matching when subscriber is submitted as Self against a spouse-held plan. Use the scanned insurance card as primary subscriber proof.",
        evalCheck:
          "Prevents silent portal rejection when EHR demographics lag behind a scanned insurance card.",
        sourceA: {
          label: "EHR Demographics",
          document: "Patient Chart Header (Intake 2025)",
          timestamp: "Updated 2025-11-02",
          value: "Subscriber: Elena Miller (Self)",
          snippet:
            "Primary Coverage: Pacific Shield PPO | Member ID: MEM-••••4821 | Subscriber Name: Elena Miller | Relationship: Self",
        },
        sourceB: {
          label: "Scanned Insurance Card",
          document: "Front/Back Card Scan (Check-in PDF)",
          timestamp: "Uploaded 2026-11-19",
          value: "Subscriber: David Miller (Spouse)",
          snippet:
            "Subscriber: DAVID MILLER | Group: GRP-••••910 | Member: ELENA MILLER (DEP-02, Spouse) | ID: MEM-••••4821",
        },
      },
      {
        id: "c1-therapy",
        field: "Conservative Therapy Duration",
        severity: "blocker",
        recommended: "b",
        rationale:
          "Pacific Shield requires >=6 weeks of documented conservative headache management before Brain MRI approval. The PA draft pulled only the active encounter summary.",
        evalCheck:
          "Catches incomplete clinical justification when multi-visit history sits in older unstructured visit notes.",
        sourceA: {
          label: "Auto-Drafted PA Summary",
          document: "Latest Encounter Quick-Note",
          timestamp: "2026-12-03",
          value: "Duration: Not documented (0 weeks listed)",
          snippet:
            "Assessment: Persistent unilateral migraine with visual aura. Order placed for MRI Brain w/ & w/o contrast. Prior therapy: see chart.",
        },
        sourceB: {
          label: "Neurology Visit Note",
          document: "Progress Note (Dr. H. Sato)",
          timestamp: "2026-09-14",
          value: "8 weeks Topiramate 50mg + 6 weeks cervical PT",
          snippet:
            "Patient completed 8-week trial of Topiramate 50mg BID (14 Jul - 09 Sep 2026) and 6 weeks physical therapy with persistent daily headaches.",
        },
      },
      {
        id: "c1-zip",
        field: "Rendering Facility ZIP Code",
        severity: "warning",
        recommended: "b",
        rationale:
          "Facility billing moved suites last quarter; payer roster checks the 5-digit ZIP attached to the imaging center NPI.",
        evalCheck:
          "Flags address drift between legacy clinic headers and payer provider directory records.",
        sourceA: {
          label: "Legacy EHR Facility Profile",
          document: "EHR Location Table",
          timestamp: "2024-08-10",
          value: "94103 (Old Market St Suite)",
          snippet:
            "Location: Bayview Neuro Imaging, 1140 Market St, San Francisco, CA 94103",
        },
        sourceB: {
          label: "Payer Portal Facility Roster",
          document: "In-Network Facility Lookup",
          timestamp: "Verified 2026-12-01",
          value: "94107 (Current Townsend St Suite)",
          snippet:
            "In-Network Imaging Site: Bayview Neuro Imaging, 450 Townsend St, San Francisco, CA 94107 (Active)",
        },
      },
    ],
  },
  {
    id: "PA-2026-0419",
    taskCategory: "Prior Auth (Fax / Step Therapy)",
    channel: "Fax Packet + Clinical Cover Sheet",
    patientName: "Marcus Vance",
    dob: "1979-11-04 (Synthetic)",
    memberId: "MEM-••••7304",
    payerName: "Northstar Commercial Care",
    procedureOrDrug: "Erenumab (Aimovig) 70mg Auto-Injector",
    cptOrNdc: "NDC 55513-0841-01",
    clinicName: "Bayview Outpatient Neurology",
    baseSummary: {
      caseId: "PA-2026-0419",
      patient: "Marcus Vance",
      memberId: "MEM-••••7304",
      payer: "Northstar Commercial Care",
      serviceRequested: "Aimovig 70mg/mL SC Monthly (NDC 55513-0841-01)",
      orderingProvider: "Dr. Priya Nair, MD (Headache Clinic)",
    },
    conflicts: [
      {
        id: "c2-icd10",
        field: "ICD-10 Diagnosis Specificity",
        severity: "blocker",
        recommended: "b",
        rationale:
          "CGRP inhibitor policy requires chronic migraine (G43.709) with >=15 headache days/month. Submitting unspecified migraine (G43.909) triggers automatic denial.",
        evalCheck:
          "Detects billing-code vs. clinical-note divergence before faxing the PA packet.",
        sourceA: {
          label: "Superbill / Billing Sheet",
          document: "Encounter Charge Capture",
          timestamp: "2026-12-02",
          value: "G43.909 (Migraine, unspecified, not intractable)",
          snippet:
            "Primary Dx: G43.909 Migraine, unspecified | Visit CPT: 99214 | Rx: Aimovig 70mg",
        },
        sourceB: {
          label: "Neurology Progress Note",
          document: "Headache Clinic Assessment",
          timestamp: "2026-12-02",
          value: "G43.709 (Chronic migraine without aura, 18 days/mo)",
          snippet:
            "Diagnosis: Chronic migraine without aura (G43.709). Headache diary confirms 18 headache days/month over past 4 months.",
        },
      },
      {
        id: "c2-step-therapy",
        field: "Step-Therapy Trial History",
        severity: "blocker",
        recommended: "b",
        rationale:
          "EHR med-rec missed external pharmacy fills. The faxed PBM fill log proves two qualifying prerequisite trials (Sumatriptan 90 days + Propranolol 60 days).",
        evalCheck:
          "Reconciles fragmented faxed pharmacy logs with incomplete EHR medication lists.",
        sourceA: {
          label: "EHR Active Medication List",
          document: "Med-Rec Summary",
          timestamp: "2026-12-02",
          value: "Sumatriptan 50mg (2-week trial noted)",
          snippet:
            "Historical Meds: Sumatriptan 50mg PRN - discontinued after 14 days due to fatigue. No beta-blocker listed.",
        },
        sourceB: {
          label: "Faxed Pharmacy Fill History",
          document: "PBM Claims Printout (Fax p. 3-4)",
          timestamp: "Received 2026-12-04",
          value: "Sumatriptan 90-day supply + Propranolol 60-day trial",
          snippet:
            "Rx Fill Log: Sumatriptan 100mg (3x 30-day fills, May-Jul 2026); Propranolol ER 80mg (2x 30-day fills, Aug-Sep 2026).",
        },
      },
    ],
  },
  {
    id: "CLM-2026-0881",
    taskCategory: "Claim Denial Review",
    channel: "837P Appeal & Resubmission",
    patientName: "Clara Okafor",
    dob: "1968-02-27 (Synthetic)",
    memberId: "MEM-••••1195",
    payerName: "MetroCare Advantage",
    procedureOrDrug: "EMG / Nerve Conduction Study (4-limb)",
    cptOrNdc: "CPT 95886, 95910",
    clinicName: "Bayview Outpatient Neurology",
    baseSummary: {
      caseId: "CLM-2026-0881",
      patient: "Clara Okafor",
      memberId: "MEM-••••1195",
      payer: "MetroCare Advantage",
      serviceRequested: "EMG/NCS Diagnostic Study (CPT 95886, 95910)",
      orderingProvider: "Dr. Samuel Ortiz, MD (Neuromuscular)",
    },
    conflicts: [
      {
        id: "c3-auth",
        field: "Prior Authorization Reference on Claim",
        severity: "blocker",
        recommended: "b",
        rationale:
          "Payer EOB denied with CO-197 because Box 23 on the claim left the auth field blank, even though valid approval PA-••••8842 covers the date of service.",
        evalCheck:
          "Links missing Box 23 auth numbers from clinic fax logs to prevent false-negative write-offs.",
        sourceA: {
          label: "Payer Remittance (835 EOB)",
          document: "Denial Notice CO-197",
          timestamp: "2026-12-05",
          value: "Denied CO-197 (Precertification / auth absent)",
          snippet:
            "Claim CLM-2026-0881 | DOS 2026-11-12 | Adjustment: CO-197 Precertification/authorization/notification absent | Paid: $0.00",
        },
        sourceB: {
          label: "Clinic Fax Approval Log",
          document: "Inbound Payer Fax #441",
          timestamp: "2026-11-04",
          value: "Approved Auth PA-••••8842 (Valid 2026-11-04 to 2026-12-15)",
          snippet:
            "MetroCare Utilization Mgmt: APPROVED PA-••••8842 for CPT 95886, 95910. Effective window: 11/04/2026 - 12/15/2026.",
        },
      },
      {
        id: "c3-npi",
        field: "Rendering Provider NPI",
        severity: "blocker",
        recommended: "b",
        rationale:
          "The claim transmitted the group organizational NPI in the rendering slot instead of the individual neurologist NPI tied to PA-••••8842.",
        evalCheck:
          "Prevents repeat claim rejection after attaching the missing auth number.",
        sourceA: {
          label: "Submitted 837P Claim Line",
          document: "Clearinghouse Claim Export",
          timestamp: "2026-11-15",
          value: "NPI 1982••••01 (Clinic Group NPI)",
          snippet:
            "Loop 2310B Rendering Provider: Bayview Outpatient Neurology | NPI: 1982••••01",
        },
        sourceB: {
          label: "Approved Auth Fax Record",
          document: "Inbound Payer Fax #441",
          timestamp: "2026-11-04",
          value: "NPI 1457••••89 (Dr. Samuel Ortiz, MD)",
          snippet:
            "Authorized Rendering Clinician: Samuel Ortiz, MD | Individual NPI: 1457••••89 | Auth: PA-••••8842",
        },
      },
    ],
  },
];
