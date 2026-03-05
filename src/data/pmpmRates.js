// PMPM Standard Rates — sourced from PMPM Standard Rates.docx
// Two tables: notary included in PMPM, or notary passed through at cost

// Each tier: { upTo: max patient count, withKodaCares: PMPM, withoutKodaCares: PMPM }
export const PMPM_NOTARY_INCLUDED = [
  { upTo: 5_000,     withKodaCares: 0.20, withoutKodaCares: 0.30 },
  { upTo: 75_000,    withKodaCares: 0.15, withoutKodaCares: 0.20 },
  { upTo: 150_000,   withKodaCares: 0.12, withoutKodaCares: 0.17 },
  { upTo: 250_000,   withKodaCares: 0.10, withoutKodaCares: 0.15 },
  { upTo: 500_000,   withKodaCares: 0.09, withoutKodaCares: 0.13 },
  { upTo: 750_000,   withKodaCares: 0.08, withoutKodaCares: 0.11 },
  { upTo: 1_000_000, withKodaCares: 0.07, withoutKodaCares: 0.10 },
  { upTo: 2_000_000, withKodaCares: 0.05, withoutKodaCares: 0.07 },
]

// Notary passed through at cost ($40/notarization billed separately to client)
export const PMPM_NOTARY_PASSTHROUGH = [
  { upTo: 5_000,     withKodaCares: 0.10, withoutKodaCares: 0.12 },
  { upTo: 75_000,    withKodaCares: 0.09, withoutKodaCares: 0.10 },
  { upTo: 250_000,   withKodaCares: 0.07, withoutKodaCares: 0.08 },
  { upTo: 1_000_000, withKodaCares: 0.04, withoutKodaCares: 0.05 },
  { upTo: 2_000_000, withKodaCares: 0.03, withoutKodaCares: 0.04 },
]

export const NOTARY_PASSTHROUGH_COST = 40 // $ per notarization billed to client

/**
 * Look up the recommended PMPM for a given population and configuration.
 * @param {number} totalPatients
 * @param {boolean} hasKodaCares - true if contract includes KodaCares component
 * @param {boolean} notaryPassthrough - true if notary is passed through, false if included
 * @returns {number} PMPM in dollars
 */
export function lookupPMPM(totalPatients, hasKodaCares, notaryPassthrough) {
  const table = notaryPassthrough ? PMPM_NOTARY_PASSTHROUGH : PMPM_NOTARY_INCLUDED
  const tier = table.find(t => totalPatients <= t.upTo) ?? table[table.length - 1]
  return hasKodaCares ? tier.withKodaCares : tier.withoutKodaCares
}
