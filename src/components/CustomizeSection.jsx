import { useState, useEffect } from 'react'
import { Card } from './ui/Card.jsx'
import { Field, Input } from './ui/Field.jsx'
import { Stat, StatRow } from './ui/Stat.jsx'
import { TrafficLight } from './ui/TrafficLight.jsx'
import { calculate, marginTrafficLight, roiTrafficLight } from '../utils/calculations.js'

const fmt  = (n) => n == null ? '—' : `$${Math.round(n).toLocaleString()}`
const fmtF = (n) => n == null ? '—' : `$${n.toFixed(2)}`
const pct  = (n) => n == null ? '—' : `${(n * 100).toFixed(1)}%`
const mult = (n) => n == null ? '—' : `${n.toFixed(1)}x`

export function CustomizeSection({ baseResult, inputs }) {
  const isOnetime   = inputs.pricingStructure === 'kodacares-onetime'
  const isRecurring = inputs.pricingStructure === 'kodacares-recurring'
  const isPlatform  = inputs.pricingStructure === 'platform'

  const [proposed, setProposed] = useState({
    pmpm:         baseResult?.fees?.pmpm ?? 0,
    successFee:   baseResult?.fees?.successFee ?? 0,
    upfrontFee:   baseResult?.fees?.upfrontFee ?? 0,
    recurringFee: baseResult?.fees?.recurringFee ?? 0,
  })

  // Reset proposed fees when base recommended fees change
  useEffect(() => {
    if (baseResult?.fees) {
      setProposed({
        pmpm:         baseResult.fees.pmpm         ?? 0,
        successFee:   baseResult.fees.successFee   ?? 0,
        upfrontFee:   baseResult.fees.upfrontFee   ?? 0,
        recurringFee: baseResult.fees.recurringFee ?? 0,
      })
    }
  }, [
    baseResult?.fees?.pmpm,
    baseResult?.fees?.successFee,
    baseResult?.fees?.upfrontFee,
    baseResult?.fees?.recurringFee,
  ])

  if (!baseResult) return null

  const customResult = calculate(inputs, proposed)
  const { cv, margin, roi } = customResult
  const isKodaCares = inputs.pricingStructure !== 'platform'
  const marginTL    = marginTrafficLight(margin.grossMarginPct, inputs.pricingStructure)
  const roiHighTL   = roiTrafficLight(roi.roiHighRisk)
  const roiAllTL    = roiTrafficLight(roi.roiAllInclusive)

  const setFee = (key) => (e) => {
    const val = parseFloat(e.target.value) || 0
    setProposed((prev) => ({ ...prev, [key]: val }))
  }

  return (
    <Card title="Customize Fees">
      <p className="text-xs text-gray-400 mb-5">
        Override the recommended fees to model a custom proposal. The financials below update in real time.
      </p>

      {/* Fee Inputs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {(isPlatform || isOnetime || isRecurring) && (
          <Field label="Proposed PMPM">
            <Input
              type="number"
              step="0.01"
              min="0"
              prefix="$"
              value={proposed.pmpm}
              onChange={setFee('pmpm')}
            />
          </Field>
        )}
        {isOnetime && (
          <Field label="Proposed Success Fee">
            <Input
              type="number"
              step="1"
              min="0"
              prefix="$"
              value={proposed.successFee}
              onChange={setFee('successFee')}
            />
          </Field>
        )}
        {isRecurring && (
          <>
            <Field label="Proposed Upfront Fee">
              <Input
                type="number"
                step="1"
                min="0"
                prefix="$"
                value={proposed.upfrontFee}
                onChange={setFee('upfrontFee')}
              />
            </Field>
            <Field label="Proposed Recurring Fee/mo">
              <Input
                type="number"
                step="1"
                min="0"
                prefix="$"
                value={proposed.recurringFee}
                onChange={setFee('recurringFee')}
              />
            </Field>
          </>
        )}
      </div>

      {/* Live Results */}
      <div className="border-t border-gray-100 pt-5 flex flex-col gap-4">
        <h3 className="text-xs font-semibold text-koda-gray uppercase tracking-wide">Estimated Results at Proposed Fees</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Stat label="Est. Contract Value" value={fmt(cv.total)} />
          <Stat label="Est. Gross Profit" value={fmt(margin.grossProfit)} highlight={margin.grossMarginPct > 0} />
          <div className="flex flex-col gap-0.5 p-4 rounded-xl bg-gray-50">
            <span className="text-xs font-semibold text-koda-gray uppercase tracking-wide mb-1">Gross Margin %</span>
            <span className="text-2xl font-bold text-koda-navy">{pct(margin.grossMarginPct)}</span>
            <div className="mt-1"><TrafficLight label={marginTL.label} color={marginTL.color} /></div>
          </div>
        </div>

        {/* ROI at proposed fees — KodaCares only */}
        {isKodaCares && roi.applicable && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-0.5 p-4 rounded-xl bg-gray-50">
              <span className="text-xs font-semibold text-koda-gray uppercase tracking-wide mb-1">High-Risk Only ROI</span>
              <span className="text-2xl font-bold text-koda-navy">{mult(roi.roiHighRisk)}</span>
              <div className="mt-1"><TrafficLight label={roiHighTL.label} color={roiHighTL.color} /></div>
            </div>
            <div className="flex flex-col gap-0.5 p-4 rounded-xl bg-gray-50">
              <span className="text-xs font-semibold text-koda-gray uppercase tracking-wide mb-1">All-Inclusive ROI</span>
              <span className="text-2xl font-bold text-koda-navy">{mult(roi.roiAllInclusive)}</span>
              <div className="mt-1"><TrafficLight label={roiAllTL.label} color={roiAllTL.color} /></div>
            </div>
          </div>
        )}

        {/* Vs. Recommended comparison */}
        <div className="bg-gray-50 rounded-xl p-4">
          <h4 className="text-xs font-semibold text-koda-gray uppercase tracking-wide mb-2">vs. Recommended</h4>
          <div className="divide-y divide-gray-100">
            <StatRow
              label="Contract Value"
              value={`${fmt(cv.total)} (rec. ${fmt(baseResult.cv.total)})`}
            />
            <StatRow
              label="Gross Margin"
              value={`${pct(margin.grossMarginPct)} (rec. ${pct(baseResult.margin.grossMarginPct)})`}
            />
            {isKodaCares && roi.applicable && (
              <StatRow
                label="High-Risk Only ROI"
                value={`${mult(roi.roiHighRisk)} (rec. ${mult(baseResult.roi.roiHighRisk)})`}
              />
            )}
            {isKodaCares && roi.applicable && (
              <StatRow
                label="All-Inclusive ROI"
                value={`${mult(roi.roiAllInclusive)} (rec. ${mult(baseResult.roi.roiAllInclusive)})`}
              />
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
