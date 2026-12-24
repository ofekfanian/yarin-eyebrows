/* כלי העבודה: עט מיקרובליידינג ומברשת גבות */
export function Pen(p: { className?: string }) {
  return (
    <svg className={p.className} viewBox="0 0 60 300" aria-hidden="true">
      <defs>
        <linearGradient id="penBody" x1="0" x2="1"><stop offset="0" stopColor="#c9687c" /><stop offset=".38" stopColor="#fbe3e6" /><stop offset="1" stopColor="#8d3248" /></linearGradient>
        <linearGradient id="penSteel" x1="0" x2="1"><stop offset="0" stopColor="#b3969d" /><stop offset=".45" stopColor="#fff" /><stop offset="1" stopColor="#8a6a72" /></linearGradient>
      </defs>
      <path d="M26 24 L34 24 L31.5 2 Q30 -1 28.5 3 Z" fill="url(#penSteel)" />
      <path d="M23 52 L37 52 L34 22 L26 22 Z" fill="url(#penSteel)" />
      <path d="M20 58 Q20 50 30 50 Q40 50 40 58 L43 240 Q43 298 30 298 Q17 298 17 240 Z" fill="url(#penBody)" />
      <path d="M19.4 92 H40.6 M19.2 99 H40.8 M19 106 H41" stroke="#8d3248" strokeWidth="1.6" opacity=".55" />
    </svg>
  )
}

export function Spoolie(p: { className?: string }) {
  const rows = Array.from({ length: 15 }, (_, i) => i)
  return (
    <svg className={p.className} viewBox="0 0 60 220" aria-hidden="true">
      <path d="M30 6 V96" stroke="#b78f99" strokeWidth="2.4" />
      <g stroke="#b85a70" strokeWidth="2.1" strokeLinecap="round">
        {rows.map((i) => {
          const y = 8 + i * 5.6, r = 8 + Math.sin(((i + 1) / 16) * Math.PI) * 11
          return <path key={i} d={`M${30 - r} ${y + 3} L${30 + r} ${y - 3} M${30 - r * 0.86} ${y - 1.5} L${30 + r * 0.86} ${y + 1.5}`} />
        })}
      </g>
      <rect x="25.5" y="94" width="9" height="122" rx="4.5" fill="#f7dfe3" stroke="#d98495" />
      <path d="M28.5 102 V206" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
