import { Card } from './ui/Card.jsx'
import { Field, Input, Select, Toggle } from './ui/Field.jsx'

export function InputsSection({ inputs, onChange }) {
  const set = (key) => (e) => {
    const val = e.target ? e.target.value : e
    onChange(key, val)
  }
  const setNum = (key) => (e) => {
    onChange(key, parseFloat(e.target.value) || 0)
  }
  const setToggle = (key) => (val) => onChange(key, val)

  const isKodaCares   = inputs.pricingStructure !== 'platform'
  const isRecurring   = inputs.pricingStructure === 'kodacares-recurring'
  const isOnetime     = inputs.pricingStructure === 'kodacares-onetime'

  return (
    <Card title="Inputs" accent>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Pricing Structure */}
        <div className="md:col-span-2">
          <Field label="Pricing Structure" required>
            <Select value={inputs.pricingStructure} onChange={set('pricingStructure')}>
              <option value="platform">Platform Only (PMPM)</option>
              <option value="kodacares-onetime">KodaCares — One-Time Success Fee</option>
              <option value="kodacares-recurring">KodaCares — Recurring Model</option>
            </Select>
          </Field>
        </div>

        {/* Population */}
        <Field label="Total Member / Patient Population" required>
          <Input
            type="number"
            min="0"
            value={inputs.totalPatients}
            onChange={setNum('totalPatients')}
            placeholder="e.g. 10,000"
          />
        </Field>

        {/* High Risk % */}
        <Field label="Estimated High-Risk %" hint="Default: 10%">
          <Input
            type="number"
            min="0"
            max="100"
            step="0.1"
            suffix="%"
            value={(inputs.highRiskPct * 100).toFixed(1)}
            onChange={(e) => onChange('highRiskPct', (parseFloat(e.target.value) || 0) / 100)}
            placeholder="10"
          />
        </Field>

        {/* KodaCares Engagement Rate */}
        {isKodaCares && (
          <Field label="Est. KodaCares Engagement Rate" hint="% of high-risk who complete a guide. Default: 10%">
            <Input
              type="number"
              min="0"
              max="100"
              step="0.1"
              suffix="%"
              value={(inputs.kcEngagementRate * 100).toFixed(1)}
              onChange={(e) => onChange('kcEngagementRate', (parseFloat(e.target.value) || 0) / 100)}
              placeholder="10"
            />
          </Field>
        )}

        {/* Low Risk Engagement Rate */}
        <Field label="Est. Low-Risk Engagement Rate" hint="% of total population who complete a digital guide. Default: 1%">
          <Input
            type="number"
            min="0"
            max="100"
            step="0.01"
            suffix="%"
            value={(inputs.lowRiskEngagementRate * 100).toFixed(2)}
            onChange={(e) => onChange('lowRiskEngagementRate', (parseFloat(e.target.value) || 0) / 100)}
            placeholder="1"
          />
        </Field>

        {/* Mortality Rates */}
        <Field label="Est. Mortality Rate — High-Risk" hint="Default: 20%">
          <Input
            type="number"
            min="0"
            max="100"
            step="0.1"
            suffix="%"
            value={(inputs.mortalityHighRisk * 100).toFixed(1)}
            onChange={(e) => onChange('mortalityHighRisk', (parseFloat(e.target.value) || 0) / 100)}
            placeholder="20"
          />
        </Field>

        <Field label="Est. Mortality Rate — Low-Risk" hint="Default: 5%">
          <Input
            type="number"
            min="0"
            max="100"
            step="0.1"
            suffix="%"
            value={(inputs.mortalityLowRisk * 100).toFixed(1)}
            onChange={(e) => onChange('mortalityLowRisk', (parseFloat(e.target.value) || 0) / 100)}
            placeholder="5"
          />
        </Field>

        {/* Implementation & Integration Fees */}
        <Field label="Implementation Fee" hint="Typically $7,500. Larger deployments: $20,000+">
          <Input
            type="number"
            min="0"
            prefix="$"
            value={inputs.implementationFee}
            onChange={setNum('implementationFee')}
            placeholder="7500"
          />
        </Field>

        <Field label="Integration Fee" hint="Leave as $0 if no integration required">
          <Input
            type="number"
            min="0"
            prefix="$"
            value={inputs.integrationFee}
            onChange={setNum('integrationFee')}
            placeholder="0"
          />
        </Field>

        {/* Notary */}
        <div className="md:col-span-2 flex flex-col gap-2">
          <Field label="Notary">
            <div className="flex flex-col gap-2 pt-1">
              <Toggle
                checked={inputs.notaryPassthrough}
                onChange={setToggle('notaryPassthrough')}
                label={inputs.notaryPassthrough
                  ? 'Notary passed through at cost ($40/notarization)'
                  : 'Notary included in PMPM'}
              />
            </div>
          </Field>
        </div>

        {/* Upfront Payment */}
        <div className="md:col-span-2 flex flex-col gap-2">
          <Field label="Upfront Annual Payment" hint="15% discount on platform & KodaCares fees">
            <div className="flex flex-col gap-2 pt-1">
              <Toggle
                checked={inputs.upfrontPayment}
                onChange={setToggle('upfrontPayment')}
                label={inputs.upfrontPayment ? 'Yes — 15% discount applied' : 'No — billed monthly/at completion'}
              />
            </div>
          </Field>
        </div>

      </div>
    </Card>
  )
}
