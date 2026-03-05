const COLOR_MAP = {
  green:  { bg: 'bg-koda-green',  text: 'text-white',      dot: 'bg-green-700' },
  orange: { bg: 'bg-orange-400',  text: 'text-white',      dot: 'bg-orange-600' },
  yellow: { bg: 'bg-yellow-400',  text: 'text-yellow-900', dot: 'bg-yellow-600' },
  red:    { bg: 'bg-red-500',     text: 'text-white',      dot: 'bg-red-700' },
}

export function TrafficLight({ label, color, size = 'md' }) {
  if (!label || !color) return null
  const c = COLOR_MAP[color] ?? COLOR_MAP.red
  const sizeClass = size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${sizeClass} ${c.bg} ${c.text}`}>
      <span className={`w-2 h-2 rounded-full ${c.dot}`} />
      {label}
    </span>
  )
}
