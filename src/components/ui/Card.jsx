export function Card({ title, children, className = '', accent = false }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
      {title && (
        <div className={`px-6 py-4 border-b border-gray-100 ${accent ? 'bg-koda-navy' : 'bg-gray-50'}`}>
          <h2 className={`text-sm font-700 tracking-wide uppercase ${accent ? 'text-white' : 'text-koda-navy'}`}>
            {title}
          </h2>
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  )
}
