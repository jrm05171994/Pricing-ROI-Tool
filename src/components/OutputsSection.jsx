import { Card } from './ui/Card.jsx'
import { Stat, StatRow } from './ui/Stat.jsx'
import { TrafficLight } from './ui/TrafficLight.jsx'
import { marginTrafficLight, roiTrafficLight } from '../utils/calculations.js'

const fmt  = (n) => n == null ? '—' : `$${Math.round(n).toLocaleString()}`
const fmtF = (n) => n == null ? '—' : `$${n.toFixed(2)}`
const pct  = (n) => n == null ? '—' : `${(n * 100).toFixed(1)}%`
const mult = (n) => n == null ? '—' : `${n.toFixed(1)}x`

export function OutputsSection({ result, inputs }) {
  if (!result) return null

  const { pop, fees, cv, costs, margin, roi } = result
  const isKodaCares = inputs.pricingStructure !== 'platform'
  const isOnetime   = inputs.pricingStructure === 'kodacares-onetime'
  const isRecurring = inputs.pricingStructure === 'kodacares-recurring'
  const marginTL    = marginTrafficLight(margin.grossMarginPct, inputs.pricingStructure)
  const roiHighTL   = roiTrafficLight(roi.roiHighRisk)
  const roiAllTL    = roiTrafficLight(roi.roiAllInclusive)

  return (
    <div className="flex flex-col gap-6">

      {/* Population Estimates */}
      <Card title="Population Estimates">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat
            label="Total Members"
            value={inputs.totalPatients.toLocaleString()}
          />
          <Stat
            label="High-Risk Population"
            value={pop.highRiskPopulation.toLocaleString()}
            sub={`${(inputs.highRiskPct * 100).toFixed(0)}% of total`}
          />
          {isKodaCares && (
            <Stat
              label="Est. KodaCares Guides"
              value={pop.kcGuidesCompleted.toLocaleString()}
              sub="Completed"
              highlight={pop.kcGuidesCompleted >= 200}
            />
          )}
          <Stat
            label="Est. Low-Risk Guides"
            value={pop.lowRiskGuidesCompleted.toLocaleString()}
            sub="Completed"
          />
        </div>
      </Card>

      {/* Recommended Fees */}
      <Card title="Recommended Fees">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {fees.pmpm != null && (
            <Stat label="PMPM" value={fmtF(fees.pmpm)} sub="per member / per month" highlight />
          )}
          {isOnetime && fees.successFee != null && (
            <Stat label="KodaCares Success Fee" value={fmt(fees.successFee)} sub="per completed guide" highlight />
          )}
          {isRecurring && fees.upfrontFee != null && (
            <Stat label="KodaCares Upfront Fee" value={fmt(fees.upfrontFee)} sub="per completed guide (month 1)" highlight />
          )}
          {isRecurring && fees.recurringFee != null && (
            <Stat label="KodaCares Recurring Fee" value={fmt(fees.recurringFee)} sub="per engaged patient / month" highlight />
          )}
          {inputs.implementationFee > 0 && (
            <Stat label="Implementation Fee" value={fmt(inputs.implementationFee)} />
          )}
          {inputs.integrationFee > 0 && (
            <Stat label="Integration Fee" value={fmt(inputs.integrationFee)} />
          )}
        </div>
      </Card>

      {/* Contract Value */}
      <Card title="Contract Value">
        <div className="divide-y divide-gray-100">
          {cv.pmpmRevenue > 0 && (
            <StatRow label={`PMPM Revenue (${inputs.totalPatients.toLocaleString()} members × ${fmtF(fees.pmpm)} × 12)`} value={fmt(cv.pmpmRevenue)} />
          )}
          {isOnetime && cv.kcFeeRevenue > 0 && (
            <StatRow label={`KodaCares Success Fee (${pop.kcGuidesCompleted.toLocaleString()} guides × ${fmt(fees.successFee)})`} value={fmt(cv.kcFeeRevenue)} />
          )}
          {isRecurring && cv.kcFeeRevenue > 0 && (
            <>
              <StatRow
                label={`KodaCares Upfront (${pop.kcGuidesCompleted.toLocaleString()} × ${fmt(fees.upfrontFee)})`}
                value={fmt(pop.kcGuidesCompleted * (fees.upfrontFee ?? 0))}
                indent
              />
              <StatRow
                label={`KodaCares Recurring (${pop.kcGuidesCompleted.toLocaleString()} × ${fmt(fees.recurringFee)} × 11 mo)`}
                value={fmt(pop.kcGuidesCompleted * (fees.recurringFee ?? 0) * 11)}
                indent
              />
            </>
          )}
          {cv.implementationFee > 0 && (
            <StatRow label="Implementation Fee" value={fmt(cv.implementationFee)} />
          )}
          {cv.integrationFee > 0 && (
            <StatRow label="Integration Fee" value={fmt(cv.integrationFee)} />
          )}
          {cv.notaryRevenue > 0 && (
            <StatRow label="Notary Passthrough" value={fmt(cv.notaryRevenue)} muted />
          )}
          {cv.upfrontDiscount > 0 && (
            <StatRow label="Upfront Payment Discount (–15%)" value={`–${fmt(cv.upfrontDiscount)}`} muted />
          )}
          <div className="pt-2 mt-1">
            <StatRow label="Total Contract Value" value={fmt(cv.total)} bold />
          </div>
        </div>
      </Card>

      {/* Margin */}
      <Card title="Estimated Gross Margin">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Stat label="Total Contract Value" value={fmt(cv.total)} />
          <Stat label="Estimated Gross Profit" value={fmt(margin.grossProfit)} highlight />
          <div className="flex flex-col gap-0.5 p-4 rounded-xl bg-gray-50">
            <span className="text-xs font-semibold text-koda-gray uppercase tracking-wide mb-1">Gross Margin %</span>
            <span className="text-2xl font-bold text-koda-navy">{pct(margin.grossMarginPct)}</span>
            <div className="mt-1"><TrafficLight label={marginTL.label} color={marginTL.color} /></div>
          </div>
        </div>
      </Card>

      {/* ROI */}
      {roi.applicable && (
        <Card title="Estimated Client ROI">
          <p className="text-xs text-gray-400 mb-4">
            Savings estimated using Koda & Houston Methodist cost savings study as proxy. Reflects annual healthcare cost reductions.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* High-Risk Only */}
            <div className="flex flex-col gap-3 p-4 rounded-xl bg-gray-50">
              <div>
                <span className="text-xs font-semibold text-koda-gray uppercase tracking-wide">High-Risk Only ROI</span>
                <p className="text-xs text-gray-400 mt-0.5">Savings for KodaCares patients only — all Koda fees included. More conservative.</p>
              </div>
              <div className="flex flex-col gap-1">
                <StatRow label="Est. Annual Savings (high-risk)" value={fmt(roi.highRiskSavings)} />
                <StatRow label="Total Koda Fees" value={fmt(cv.total)} />
                <div className="pt-1 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-koda-navy">ROI Multiple</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-koda-navy">{mult(roi.roiHighRisk)}</span>
                      <TrafficLight label={roiHighTL.label} color={roiHighTL.color} size="sm" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* All-Inclusive */}
            <div className="flex flex-col gap-3 p-4 rounded-xl bg-koda-teal-light">
              <div>
                <span className="text-xs font-semibold text-koda-navy uppercase tracking-wide">All-Inclusive ROI</span>
                <p className="text-xs text-koda-navy/60 mt-0.5">Savings for full population (high-risk + low-risk digital guides) — all fees included.</p>
              </div>
              <div className="flex flex-col gap-1">
                <StatRow label="Est. Annual Savings (high-risk)" value={fmt(roi.highRiskSavings)} />
                <StatRow label="Est. Annual Savings (low-risk)" value={fmt(roi.lowRiskSavings)} />
                <StatRow label="Total Koda Fees" value={fmt(cv.total)} />
                <div className="pt-1 border-t border-koda-navy/20">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-koda-navy">ROI Multiple</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-koda-navy">{mult(roi.roiAllInclusive)}</span>
                      <TrafficLight label={roiAllTL.label} color={roiAllTL.color} size="sm" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </Card>
      )}

    </div>
  )
}
