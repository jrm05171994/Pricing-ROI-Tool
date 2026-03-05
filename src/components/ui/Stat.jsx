export function Stat({ label, value, sub, highlight }) {
  return (
    <div className={`flex flex-col gap-0.5 p-4 rounded-xl ${highlight ? 'bg-koda-teal-light' : 'bg-gray-50'}`}>
      <span className="text-xs font-semibold text-koda-gray uppercase tracking-wide">{label}</span>
      <span className={`text-2xl font-bold ${highlight ? 'text-koda-navy' : 'text-koda-gray'}`}>{value}</span>
      {sub && <span className="text-xs text-gray-400">{sub}</span>}
    </div>
  )
}

export function StatRow({ label, value, bold, muted, indent }) {
  return (
    <div className={`flex justify-between items-center py-1.5 ${indent ? 'pl-4' : ''} ${bold ? 'font-semibold' : ''}`}>
      <span className={`text-sm ${muted ? 'text-gray-400' : 'text-koda-gray'}`}>{label}</span>
      <span className={`text-sm ${muted ? 'text-gray-400' : bold ? 'text-koda-navy font-semibold' : 'text-koda-gray'}`}>{value}</span>
    </div>
  )
}
