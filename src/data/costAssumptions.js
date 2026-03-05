// Cost assumptions — sourced from "Assumptions and Pricing File.xlsx"
// Unit Econ Assumptions + Clinops & PEM Labor Assumptions tabs

// ─── Labor Rates ──────────────────────────────────────────────────────────────
export const PSA_HOURLY_RATE = 28.13   // $ blended hourly
export const PA_HOURLY_RATE  = 41.83   // $ blended hourly
export const WAGES_TO_COGS   = 0.80    // portion of wages allocated to COGS

// ─── PA Time per Activity ─────────────────────────────────────────────────────
export const PA_INITIAL_CALL_HOURS  = 1.17  // hrs per call (incl. charting)
export const PA_FOLLOWUP_CALLS      = 2     // follow-up calls per engaged patient
export const PA_FOLLOWUP_HOURS_EACH = 0.50  // hrs per follow-up call

// ─── PSA Time per Activity ────────────────────────────────────────────────────
export const PSA_MIN_DIGITAL_PATIENT     = 7   // min per digital support call
export const PSA_MIN_KC_NON_ENGAGED      = 9   // min per outreach call (non-engaged high-risk)
export const PSA_MIN_KC_ENGAGED          = 30  // min per engaged KodaCares patient call

// ─── KodaCares Population Assumptions ─────────────────────────────────────────
export const KC_ACCOUNT_CREATION_RATE   = 0.25  // % of high-risk that create accounts
export const KC_GUIDE_COMPLETION_RATE   = 0.15  // % of high-risk that complete guides
export const KC_NOTARIZATION_RATE       = 0.40  // % of guide completers notarized
export const KC_EPARTY_WITNESS_RATE     = 0.50  // % of notarized using e-witness
export const KC_JOURNEY_MONTHS         = 16     // average KodaCares engagement length (months)
export const KC_PSA_INTERVENTION_RATE  = 0.70   // % of patients subject to PSA intervention

// ─── Digital (Low-Touch / Platform) Assumptions ───────────────────────────────
export const DIG_ACCOUNT_CREATION_RATE = 0.01   // 1% of total population
export const DIG_GUIDE_COMPLETION_RATE = 0.75   // % of accounts that complete guide
export const DIG_NOTARIZATION_RATE     = 0.30
export const DIG_PATIENT_CALL_RATE     = 0.05   // % of guide completers that call Koda

// ─── Notary Costs ─────────────────────────────────────────────────────────────
export const NOTARY_COST_PER_GUIDE     = 19.45  // PandaDoc virtual notarization cost

// ─── Patient Incentives ───────────────────────────────────────────────────────
export const INCENTIVE_GUIDE_COMPLETE  = 15  // $ per KodaCares PA appt scheduled/attended
export const INCENTIVE_NOTARY          = 5   // $ per notarization

// ─── Variable Software Costs (per patient per period) ─────────────────────────
export const SW_ZUS_HEALTH_PMPM        = 1.30   // $ per KodaCares engaged patient/month
export const SW_TEXT_PER_PATIENT       = 0.11   // $ per text (360cloud)
export const SW_CALL_PER_PATIENT       = 0.10   // $ per call (Aircall variable)
export const SW_FAX_PER_PAGE           = 0.25   // $ per faxed page
export const SW_FAX_PAGES_PER_PATIENT  = 15     // pages per notarization/paper record
export const SW_TEXTS_PER_PATIENT      = 5      // texts per engaged patient
export const SW_CALLS_PER_PATIENT      = 5      // calls per patient
export const SW_LETTER_COST_EACH       = 0.829  // $ per marketing letter (Lob)
export const SW_AWS_COST_PER_RECORD    = 0.0011 // $ per patient managed/month
export const SW_MONGO_COST_PER_RECORD  = 0.00055// $ per patient managed/month

// ─── Fixed Software Costs (per month, shared across all clients) ──────────────
// These are allocated proportionally per client based on patient count
export const SW_FIXED_MONTHLY = {
  pandadoc:    110,    // per Clinops employee
  aircall:     60,     // per Clinops employee
  calendly:    20,     // per Clinops employee
  healthCloud: 158.02, // per Clinops employee (CRM)
  freshworks:  911.83,
  lob:         833.33,
  massmailer:  449.00,
  srfax:       120.00,
  aiVoice:     500.00,
}

// ─── Margin Targets ───────────────────────────────────────────────────────────
export const TARGET_MARGIN_PLATFORM   = 0.85  // 85% gross margin for platform
export const TARGET_MARGIN_KODACARES  = 0.70  // 70% gross margin for KodaCares

// ─── KodaCares Recurring Model Defaults ──────────────────────────────────────
// Steady state: month 1 = upfront fee, months 2-16 = recurring fee
export const KC_UPFRONT_FEE_DEFAULT   = 225   // midpoint of $200-250 range
export const KC_RECURRING_FEE_DEFAULT = 40    // midpoint of $35-45 range
export const KC_RECURRING_MONTHS      = 11    // steady state: 12 months total - 1 upfront month

// ─── Discounts ────────────────────────────────────────────────────────────────
export const UPFRONT_PAYMENT_DISCOUNT = 0.15  // 15% discount for annual upfront payment
