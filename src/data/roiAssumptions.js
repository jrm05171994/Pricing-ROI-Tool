// ROI Assumptions — sourced from "Koda & Houston Methodist Cost Savings Study.pdf"
// and "HMCC ROI Calculator.xlsx"
// These are hardcoded from the HMCC study and used as proxies for all prospects.

// ─── Baseline healthcare utilization (per high-risk patient per year) ──────────
// Source: HMCC Summary NEW tab — 186 patient cohort
export const BASELINE = {
  icu: {
    avgLOS: 2,           // days per event
    eventsPerPatientYr: 0.10,
    costPerDay: 5_000,   // $
  },
  ed: {
    avgLOS: 1,
    eventsPerPatientYr: 2.0,
    costPerVisit: 1_500,
  },
  inpatient: {
    avgLOS: 4.5,         // days per event
    eventsPerPatientYr: 0.50,
    costPerDay: 2_000,
  },
  terminalHospital: {
    avgLOS: 6.732,
    eventsPerPatientYr: 0.05,
    costPerDay: 5_000,
  },
}

// ─── Koda reduction factors (from HMCC study, ACP Completers cohort) ──────────
// Source: HMCC ROI Calculation NEW tab
export const KODA_REDUCTIONS = {
  icu: {
    losReduction:   0.61,  // 61% LOS reduction
    eventReduction: 0.32,  // 32% event count reduction
  },
  ed: {
    losReduction:   0,
    eventReduction: -0.01, // slight increase in ED (higher hospice use displaces ED)
  },
  inpatient: {
    losReduction:   0.20,  // 20% LOS reduction
    eventReduction: 0.07,  // 7% event count reduction
  },
  terminalHospital: {
    losReduction:   0.48,  // 48% LOS reduction
    eventReduction: 0.76,  // 76% event volume reduction
  },
}

// ─── Derived: savings per high-risk KodaCares completed patient (annual) ───────
// Calculated: ($528,131 total savings / 165 guides completed) from HMCC study
export const SAVINGS_PER_KC_GUIDE_ANNUAL = 3_200  // $

// ─── Savings for low-risk (digital guide) patients ────────────────────────────
// No direct study data for low-risk; estimated at ~5% mortality rate x high-risk savings
// Using mortality-adjusted proxy: avg $500/year per digital guide completed
export const SAVINGS_PER_DIGITAL_GUIDE_ANNUAL = 500  // $

// ─── High-risk patient baseline margin (for healthcare systems context) ────────
export const HIGH_RISK_BASELINE_MARGIN = -0.156  // -15.6% — high-risk patients lose money for health systems
export const REPLACEMENT_PATIENT_MARGIN = 0.50   // 50% — margin from higher-acuity patients filling freed beds
