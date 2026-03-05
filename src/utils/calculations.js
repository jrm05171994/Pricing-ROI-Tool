import { lookupPMPM, NOTARY_PASSTHROUGH_COST } from '../data/pmpmRates.js'
import {
  PSA_HOURLY_RATE, PA_HOURLY_RATE,
  PA_INITIAL_CALL_HOURS, PA_FOLLOWUP_CALLS, PA_FOLLOWUP_HOURS_EACH,
  PSA_MIN_KC_NON_ENGAGED, PSA_MIN_KC_ENGAGED,
  PSA_MIN_DIGITAL_PATIENT,
  KC_GUIDE_COMPLETION_RATE, KC_NOTARIZATION_RATE,
  KC_PSA_INTERVENTION_RATE,
  KC_JOURNEY_MONTHS, KC_RECURRING_MONTHS,
  DIG_GUIDE_COMPLETION_RATE, DIG_ACCOUNT_CREATION_RATE, DIG_NOTARIZATION_RATE,
  DIG_PATIENT_CALL_RATE,
  NOTARY_COST_PER_GUIDE,
  INCENTIVE_GUIDE_COMPLETE, INCENTIVE_NOTARY,
  SW_ZUS_HEALTH_PMPM, SW_TEXT_PER_PATIENT, SW_CALL_PER_PATIENT,
  SW_TEXTS_PER_PATIENT, SW_CALLS_PER_PATIENT,
  SW_AWS_COST_PER_RECORD, SW_MONGO_COST_PER_RECORD,
  SW_LETTER_COST_EACH,
  TARGET_MARGIN_PLATFORM, TARGET_MARGIN_KODACARES,
  UPFRONT_PAYMENT_DISCOUNT,
} from '../data/costAssumptions.js'
import {
  SAVINGS_PER_KC_GUIDE_ANNUAL,
  SAVINGS_PER_DIGITAL_GUIDE_ANNUAL,
} from '../data/roiAssumptions.js'

// ─── Population Derivations ───────────────────────────────────────────────────

export function derivePopulation(inputs) {
  const { totalPatients, highRiskPct, kcEngagementRate, lowRiskEngagementRate } = inputs

  const highRiskPopulation       = Math.round(totalPatients * highRiskPct)
  const lowRiskPopulation        = totalPatients - highRiskPopulation
  const kcGuidesCompleted        = Math.round(highRiskPopulation * kcEngagementRate)
  const lowRiskGuidesCompleted   = Math.round(totalPatients * lowRiskEngagementRate)

  return { highRiskPopulation, lowRiskPopulation, kcGuidesCompleted, lowRiskGuidesCompleted }
}

// ─── Cost Calculations ────────────────────────────────────────────────────────

/**
 * Estimate cost per completed KodaCares guide.
 * Includes PSA outreach, PA calls, notary, incentives, variable software.
 */
export function calcKCCostPerGuide(notaryPassthrough) {
  // PA costs per completed guide
  const paInitial  = PA_INITIAL_CALL_HOURS * PA_HOURLY_RATE
  const paFollowup = PA_FOLLOWUP_CALLS * PA_FOLLOWUP_HOURS_EACH * PA_HOURLY_RATE
  const paCost     = paInitial + paFollowup

  // PSA costs per completed guide
  // For every 1 guide completed, there are (1/KC_GUIDE_COMPLETION_RATE - 1) non-completers
  // that received PSA outreach (at 70% PSA intervention rate)
  const nonEngagedPerGuide = (1 / KC_GUIDE_COMPLETION_RATE) - 1  // ~5.67
  const psaOutreachCostPerGuide =
    nonEngagedPerGuide * KC_PSA_INTERVENTION_RATE * (PSA_MIN_KC_NON_ENGAGED / 60) * PSA_HOURLY_RATE
  const psaEngagedCost = (PSA_MIN_KC_ENGAGED / 60) * PSA_HOURLY_RATE
  const psaCost = psaOutreachCostPerGuide + psaEngagedCost

  // Notary costs (only if included in PMPM — passthrough not added to Koda cost)
  const notaryCost = notaryPassthrough
    ? 0
    : KC_NOTARIZATION_RATE * NOTARY_COST_PER_GUIDE

  // Patient incentives
  const incentiveCost = INCENTIVE_GUIDE_COMPLETE + KC_NOTARIZATION_RATE * INCENTIVE_NOTARY

  // Variable software over the KodaCares journey (per engaged patient)
  const zusCost   = SW_ZUS_HEALTH_PMPM * KC_JOURNEY_MONTHS
  const textCost  = SW_TEXT_PER_PATIENT * SW_TEXTS_PER_PATIENT * KC_JOURNEY_MONTHS
  const callCost  = SW_CALL_PER_PATIENT * SW_CALLS_PER_PATIENT * KC_JOURNEY_MONTHS
  const infraCost = (SW_AWS_COST_PER_RECORD + SW_MONGO_COST_PER_RECORD) * KC_JOURNEY_MONTHS
  const swCost    = zusCost + textCost + callCost + infraCost

  return paCost + psaCost + notaryCost + incentiveCost + swCost
}

/**
 * Estimate total Platform costs for a given population and period (annual).
 */
export function calcPlatformCosts(totalPatients, lowRiskGuidesCompleted, notaryPassthrough) {
  // Infrastructure: AWS + Mongo per patient per month * 12
  const infraCost = (SW_AWS_COST_PER_RECORD + SW_MONGO_COST_PER_RECORD) * totalPatients * 12

  // Digital guide completers — PSA support calls
  const psaSupportCost = lowRiskGuidesCompleted * DIG_PATIENT_CALL_RATE
    * (PSA_MIN_DIGITAL_PATIENT / 60) * PSA_HOURLY_RATE

  // Marketing letters to 5% of population per month * 12
  const letterCost = totalPatients * 0.05 * SW_LETTER_COST_EACH * 12

  // Notary costs for digital guides (if included)
  const notaryDigCost = notaryPassthrough
    ? 0
    : lowRiskGuidesCompleted * DIG_NOTARIZATION_RATE * NOTARY_COST_PER_GUIDE

  // Text + call variable costs for digital guides
  const textCallCost = lowRiskGuidesCompleted
    * (SW_TEXT_PER_PATIENT * SW_TEXTS_PER_PATIENT + SW_CALL_PER_PATIENT * SW_CALLS_PER_PATIENT)

  return infraCost + psaSupportCost + letterCost + notaryDigCost + textCallCost
}

// ─── Recommended Fees ─────────────────────────────────────────────────────────

export function calcRecommendedFees(inputs) {
  const { totalPatients, pricingStructure, notaryPassthrough } = inputs
  const isKodaCares = pricingStructure !== 'platform'

  // PMPM: always recommended from rate table
  const pmpm = lookupPMPM(totalPatients, isKodaCares, notaryPassthrough)

  if (pricingStructure === 'platform') {
    return { pmpm, successFee: null, upfrontFee: null, recurringFee: null }
  }

  if (pricingStructure === 'kodacares-onetime') {
    const costPerGuide = calcKCCostPerGuide(notaryPassthrough)
    const successFee   = Math.ceil(costPerGuide / (1 - TARGET_MARGIN_KODACARES) / 5) * 5
    return { pmpm, successFee, upfrontFee: null, recurringFee: null }
  }

  if (pricingStructure === 'kodacares-recurring') {
    const costPerGuide = calcKCCostPerGuide(notaryPassthrough)
    // Upfront covers all direct costs (just cost-recovery), recurring provides profit
    const upfrontFee   = Math.ceil(costPerGuide / 5) * 5
    // Monthly recurring: approximate using Zus + variable costs + PA ongoing
    const monthlyOngoing = SW_ZUS_HEALTH_PMPM
      + SW_TEXT_PER_PATIENT * SW_TEXTS_PER_PATIENT
      + SW_CALL_PER_PATIENT * SW_CALLS_PER_PATIENT
    const recurringFee = Math.ceil(monthlyOngoing / (1 - TARGET_MARGIN_KODACARES) / 5) * 5
    return { pmpm, successFee: null, upfrontFee, recurringFee }
  }

  return { pmpm: null, successFee: null, upfrontFee: null, recurringFee: null }
}

// ─── Contract Value ───────────────────────────────────────────────────────────

/**
 * Calculate contract value breakdown by revenue stream.
 * @param {object} pop - derived population
 * @param {object} fees - { pmpm, successFee, upfrontFee, recurringFee }
 * @param {object} inputs - raw inputs
 */
export function calcContractValue(pop, fees, inputs) {
  const {
    pricingStructure, totalPatients, implementationFee, integrationFee, upfrontPayment, notaryPassthrough
  } = inputs
  const { kcGuidesCompleted, lowRiskGuidesCompleted, highRiskPopulation } = pop
  const { pmpm, successFee, upfrontFee, recurringFee } = fees

  let pmpmRevenue      = 0
  let kcFeeRevenue     = 0
  let notaryRevenue    = 0

  const annualPMPM = (pmpm ?? 0) * totalPatients * 12

  if (pricingStructure === 'platform') {
    pmpmRevenue = annualPMPM
  }

  if (pricingStructure === 'kodacares-onetime') {
    pmpmRevenue  = annualPMPM
    kcFeeRevenue = kcGuidesCompleted * (successFee ?? 0)
  }

  if (pricingStructure === 'kodacares-recurring') {
    pmpmRevenue  = annualPMPM
    kcFeeRevenue = kcGuidesCompleted * (upfrontFee ?? 0)
      + kcGuidesCompleted * (recurringFee ?? 0) * KC_RECURRING_MONTHS
  }

  // Notary passthrough revenue (billed at cost to client)
  if (notaryPassthrough) {
    if (pricingStructure !== 'platform') {
      notaryRevenue += kcGuidesCompleted * KC_NOTARIZATION_RATE * NOTARY_PASSTHROUGH_COST
    }
    notaryRevenue += lowRiskGuidesCompleted * DIG_NOTARIZATION_RATE * NOTARY_PASSTHROUGH_COST
  }

  const upfrontDiscount = upfrontPayment
    ? (pmpmRevenue + kcFeeRevenue) * UPFRONT_PAYMENT_DISCOUNT
    : 0

  const subtotal = pmpmRevenue + kcFeeRevenue - upfrontDiscount
  const total = subtotal + implementationFee + integrationFee + notaryRevenue

  return {
    pmpmRevenue,
    kcFeeRevenue,
    notaryRevenue,
    implementationFee,
    integrationFee,
    upfrontDiscount,
    subtotal,
    total,
  }
}

// ─── Estimated Costs ──────────────────────────────────────────────────────────

export function calcEstimatedCosts(pop, inputs) {
  const { pricingStructure, totalPatients, notaryPassthrough } = inputs
  const { kcGuidesCompleted, lowRiskGuidesCompleted } = pop

  const platformCosts = calcPlatformCosts(totalPatients, lowRiskGuidesCompleted, notaryPassthrough)

  let kodaCaresCosts = 0
  if (pricingStructure !== 'platform') {
    const costPerGuide = calcKCCostPerGuide(notaryPassthrough)
    kodaCaresCosts = kcGuidesCompleted * costPerGuide
  }

  return {
    platformCosts,
    kodaCaresCosts,
    total: platformCosts + kodaCaresCosts,
  }
}

// ─── Gross Profit & Margin ────────────────────────────────────────────────────

export function calcMargin(contractValue, estimatedCosts) {
  const grossProfit = contractValue - estimatedCosts
  const grossMarginPct = contractValue > 0 ? grossProfit / contractValue : 0
  return { grossProfit, grossMarginPct }
}

// ─── ROI ─────────────────────────────────────────────────────────────────────

export function calcROI(pop, contractTotal, inputs) {
  const { kcGuidesCompleted, lowRiskGuidesCompleted } = pop
  const { pricingStructure } = inputs

  // High-risk only: KodaCares guide savings vs. total Koda fees
  const highRiskSavings = kcGuidesCompleted * SAVINGS_PER_KC_GUIDE_ANNUAL

  // All-inclusive: adds low-risk digital guide savings
  const lowRiskSavings  = lowRiskGuidesCompleted * SAVINGS_PER_DIGITAL_GUIDE_ANNUAL
  const allInclusiveSavings = highRiskSavings + lowRiskSavings

  const roiHighRisk    = contractTotal > 0 ? allInclusiveSavings > 0
    ? (highRiskSavings / contractTotal) : 0 : 0
  const roiAllInclusive = contractTotal > 0 ? (allInclusiveSavings / contractTotal) : 0

  // ROI is only meaningful for KodaCares structures (there's a direct clinical intervention)
  const applicable = pricingStructure !== 'platform'

  return {
    highRiskSavings,
    lowRiskSavings,
    allInclusiveSavings,
    roiHighRisk,
    roiAllInclusive,
    applicable,
  }
}

// ─── Traffic Light Evaluations ────────────────────────────────────────────────

export function marginTrafficLight(grossMarginPct, pricingStructure) {
  const isKodaCares = pricingStructure !== 'platform'

  if (isKodaCares) {
    if (grossMarginPct >= 0.70) return { label: 'Great', color: 'green' }
    if (grossMarginPct >= 0.60) return { label: 'Good',  color: 'orange' }
    if (grossMarginPct >= 0.50) return { label: 'Ok',    color: 'yellow' }
    return { label: 'Not good', color: 'red' }
  } else {
    if (grossMarginPct >= 0.85) return { label: 'Great', color: 'green' }
    if (grossMarginPct >= 0.75) return { label: 'Good',  color: 'orange' }
    if (grossMarginPct >= 0.65) return { label: 'Ok',    color: 'yellow' }
    return { label: 'Not good', color: 'red' }
  }
}

export function roiTrafficLight(roiMultiple) {
  if (roiMultiple >= 6) return { label: 'Great', color: 'green' }
  if (roiMultiple >= 4) return { label: 'Good',  color: 'orange' }
  if (roiMultiple >= 3) return { label: 'Ok',    color: 'yellow' }
  return { label: 'Not good', color: 'red' }
}

// ─── Insights ─────────────────────────────────────────────────────────────────

export function generateInsights(pop, contractValue, margin, roi, inputs) {
  const insights = []
  const { pricingStructure, totalPatients } = inputs
  const { kcGuidesCompleted, highRiskPopulation } = pop
  const isKodaCares = pricingStructure !== 'platform'

  // Minimum viability check
  if (isKodaCares && kcGuidesCompleted < 200) {
    insights.push({
      level: 'warning',
      message: `Estimated KodaCares guides completed (${kcGuidesCompleted}) is below 200. This prospect size may not be economically viable — strongly consider whether to move forward with contracting.`,
    })
  }

  // Very small population
  if (totalPatients < 5_000) {
    insights.push({
      level: 'info',
      message: `Total population of ${totalPatients.toLocaleString()} is at the smallest PMPM tier. Margins may be lower than typical — consider whether implementation complexity is justified.`,
    })
  }

  // Very large population — flag integration importance
  if (totalPatients >= 250_000) {
    insights.push({
      level: 'info',
      message: `Large population (${totalPatients.toLocaleString()} members). Integration fee and implementation structure are especially important at this scale — ensure tech stack alignment is scoped correctly.`,
    })
  }

  // Margin caution
  if (margin.grossMarginPct < (isKodaCares ? 0.50 : 0.65)) {
    insights.push({
      level: 'warning',
      message: `Estimated gross margin (${(margin.grossMarginPct * 100).toFixed(1)}%) is below the "Ok" threshold. Revisit fee structure or population assumptions before sharing with the prospect.`,
    })
  }

  // ROI signal for KodaCares
  if (isKodaCares && roi.applicable) {
    if (roi.roiAllInclusive >= 6) {
      insights.push({
        level: 'positive',
        message: `Strong ROI story: ${roi.roiAllInclusive.toFixed(1)}x all-inclusive return. This is compelling for a value-based conversation with the prospect.`,
      })
    } else if (roi.roiHighRisk < 3) {
      insights.push({
        level: 'warning',
        message: `ROI on high-risk population only is ${roi.roiHighRisk.toFixed(1)}x — below the "Ok" threshold. The all-inclusive ROI (${roi.roiAllInclusive.toFixed(1)}x) is stronger and may be worth leading with.`,
      })
    }
  }

  // Platform-only note about KodaCares upsell
  if (pricingStructure === 'platform' && highRiskPopulation >= 200) {
    insights.push({
      level: 'info',
      message: `This prospect has an estimated ${highRiskPopulation.toLocaleString()} high-risk patients — strong candidate for a future KodaCares upsell once the platform relationship is established.`,
    })
  }

  return insights
}

// ─── Master Calculation ───────────────────────────────────────────────────────

/**
 * Run all calculations from raw inputs. Returns complete output object.
 */
export function calculate(inputs, feeOverrides = null) {
  const pop   = derivePopulation(inputs)
  const fees  = feeOverrides ?? calcRecommendedFees(inputs)
  const cv    = calcContractValue(pop, fees, inputs)
  const costs = calcEstimatedCosts(pop, inputs)
  const margin = calcMargin(cv.total, costs.total)
  const roi   = calcROI(pop, cv.total, inputs)
  const insights = generateInsights(pop, cv, margin, roi, inputs)

  return { pop, fees, cv, costs, margin, roi, insights }
}
