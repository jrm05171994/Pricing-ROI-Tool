import { useState, useMemo } from 'react'
import { InputsSection } from './components/InputsSection.jsx'
import { OutputsSection } from './components/OutputsSection.jsx'
import { CustomizeSection } from './components/CustomizeSection.jsx'
import { InsightsSection } from './components/InsightsSection.jsx'
import { calculate } from './utils/calculations.js'

const DEFAULT_INPUTS = {
  pricingStructure:      'kodacares-onetime',
  totalPatients:         10000,
  highRiskPct:           0.10,
  kcEngagementRate:      0.10,
  lowRiskEngagementRate: 0.01,
  mortalityHighRisk:     0.20,
  mortalityLowRisk:      0.05,
  implementationFee:     7500,
  integrationFee:        0,
  notaryPassthrough:     false,
  upfrontPayment:        false,
}

export default function App() {
  const [inputs, setInputs] = useState(DEFAULT_INPUTS)

  const updateInput = (key, value) => {
    setInputs(prev => ({ ...prev, [key]: value }))
  }

  const result = useMemo(() => {
    try {
      return calculate(inputs)
    } catch (e) {
      console.error('Calculation error:', e)
      return null
    }
  }, [inputs])

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-koda-navy shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-white text-xl font-bold tracking-tight">Koda Pricing & ROI Tool</h1>
            <p className="text-koda-teal text-sm mt-0.5 font-medium">
              Proposal estimator for sales — internal use only
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-koda-teal-light text-xs font-semibold uppercase tracking-widest">
              Powered by Koda
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left column: Inputs */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <InputsSection inputs={inputs} onChange={updateInput} />

            {/* Notes box */}
            <div className="text-xs text-gray-400 bg-white rounded-2xl border border-gray-100 p-4 leading-relaxed space-y-1">
              <p><strong className="text-koda-gray">Defaults:</strong> High-risk 10% · KodaCares engagement 10% · Low-risk 1% · Notary included · No upfront discount</p>
              <p><strong className="text-koda-gray">ROI:</strong> Estimated using Koda & Houston Methodist cost savings study as proxy.</p>
              <p><strong className="text-koda-gray">KodaCares recurring:</strong> Assumes steady state (11 months recurring after month-1 upfront fee).</p>
            </div>
          </div>

          {/* Right column: Outputs */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <OutputsSection result={result} inputs={inputs} />
            <CustomizeSection baseResult={result} inputs={inputs} />
            <InsightsSection insights={result?.insights} />
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
          <p className="text-xs text-gray-400">
            Koda Healthcare — Internal Use Only · Estimates based on HMCC Cost Savings Study & standard rate assumptions · Not for distribution
          </p>
        </div>
      </footer>

    </div>
  )
}
