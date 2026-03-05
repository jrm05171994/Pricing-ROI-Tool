export function Field({ label, hint, children, required }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-koda-gray uppercase tracking-wide">
        {label}{required && <span className="text-koda-coral ml-0.5">*</span>}
      </label>
      {hint && <p className="text-xs text-gray-400 -mt-0.5">{hint}</p>}
      {children}
    </div>
  )
}

const inputBase =
  'rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-koda-gray ' +
  'focus:outline-none focus:ring-2 focus:ring-koda-teal focus:border-transparent ' +
  'transition placeholder-gray-300'

export function Input({ prefix, suffix, ...props }) {
  if (prefix || suffix) {
    return (
      <div className="flex items-center rounded-lg border border-gray-200 bg-white focus-within:ring-2 focus-within:ring-koda-teal focus-within:border-transparent overflow-hidden transition">
        {prefix && <span className="px-3 text-sm text-gray-400 border-r border-gray-200 bg-gray-50 h-full flex items-center py-2 select-none">{prefix}</span>}
        <input className="flex-1 px-3 py-2 text-sm text-koda-gray focus:outline-none bg-transparent" {...props} />
        {suffix && <span className="px-3 text-sm text-gray-400 border-l border-gray-200 bg-gray-50 h-full flex items-center py-2 select-none">{suffix}</span>}
      </div>
    )
  }
  return <input className={inputBase} {...props} />
}

export function Select({ children, ...props }) {
  return (
    <select className={`${inputBase} cursor-pointer`} {...props}>
      {children}
    </select>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <div
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-koda-teal' : 'bg-gray-200'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}
        />
      </div>
      <span className="text-xs font-medium text-koda-gray">{label}</span>
    </label>
  )
}
