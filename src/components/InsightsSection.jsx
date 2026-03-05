import { Card } from './ui/Card.jsx'

const LEVEL_STYLES = {
  warning:  { bg: 'bg-amber-50 border-amber-200',  icon: '⚠️', text: 'text-amber-800' },
  info:     { bg: 'bg-koda-teal-light border-koda-teal/30', icon: 'ℹ️', text: 'text-koda-navy' },
  positive: { bg: 'bg-green-50 border-green-200',  icon: '✅', text: 'text-green-800' },
}

export function InsightsSection({ insights }) {
  if (!insights || insights.length === 0) return null

  return (
    <Card title="Insights">
      <div className="flex flex-col gap-3">
        {insights.map((insight, i) => {
          const s = LEVEL_STYLES[insight.level] ?? LEVEL_STYLES.info
          return (
            <div key={i} className={`flex gap-3 p-4 rounded-xl border ${s.bg}`}>
              <span className="text-base flex-shrink-0 mt-0.5">{s.icon}</span>
              <p className={`text-sm leading-relaxed ${s.text}`}>{insight.message}</p>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
