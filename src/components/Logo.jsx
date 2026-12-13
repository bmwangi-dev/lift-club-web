// Lift Club mark: a weight plate (green ring) holding an "L" whose foot is a loaded barbell.
export function Mark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Lift Club">
      <circle cx="32" cy="32" r="30" fill="#1f7a3f" />
      <circle cx="32" cy="32" r="30" fill="none" stroke="#efe6d3" strokeWidth="2" strokeDasharray="2.5 4.2" opacity=".55" />
      <circle cx="32" cy="32" r="24.5" fill="#0b2016" />
      <rect x="19" y="13" width="9" height="32" rx="2" fill="#efe6d3" />
      <rect x="19" y="39" width="26" height="6" rx="1.5" fill="#f47b20" />
      <rect x="43" y="31" width="5" height="22" rx="1.5" fill="#efe6d3" />
      <rect x="48" y="35" width="3" height="14" rx="1" fill="#f47b20" />
    </svg>
  )
}

export default function Logo({ size = 40, tone = 'light', stacked = false }) {
  const text = tone === 'light' ? 'text-cream' : 'text-forest'
  return (
    <span className={`inline-flex items-center gap-2.5 ${stacked ? 'flex-col' : ''}`}>
      <Mark size={size} />
      <span className={`display leading-none ${text}`} style={{ fontSize: size * 0.6 }}>
        Lift <span className="text-lc-orange">Club</span>
      </span>
    </span>
  )
}
