export default function ProductIcon({ name }: { name: string }) {
  if (name === "knife")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <path d="M18 52 L58 14 Q64 8 70 14 L74 18 Q78 24 72 30 L34 64 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" strokeLinejoin="round" />
        <rect x="6" y="56" width="22" height="10" rx="3" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
        <rect x="6" y="66" width="14" height="5" rx="2" fill="#451a03" />
      </svg>
    );
  if (name === "kandi")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <path d="M14 14 Q62 18 72 48 Q70 58 60 56 Q30 46 14 30 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" strokeLinejoin="round" />
        <rect x="6" y="58" width="20" height="14" rx="3" transform="rotate(-20 16 65)" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
      </svg>
    );
  if (name === "paper")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <circle cx="24" cy="58" r="10" fill="none" stroke="#475569" strokeWidth="3" />
        <circle cx="56" cy="58" r="10" fill="none" stroke="#475569" strokeWidth="3" />
        <path d="M28 50 L56 20 L62 26 L34 56 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" strokeLinejoin="round" />
        <path d="M52 50 L24 20 L18 26 L46 56 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" strokeLinejoin="round" />
        <rect x="6" y="20" width="12" height="8" rx="4" fill="#1e3a8a" />
        <rect x="62" y="20" width="12" height="8" rx="4" fill="#1e3a8a" />
      </svg>
    );
  if (name === "blade")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <path d="M20 20 L60 20 L60 30 L40 62 L20 62 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" strokeLinejoin="round" />
        <line x1="30" y1="30" x2="50" y2="30" stroke="#64748b" strokeWidth="1.5" />
        <line x1="30" y1="38" x2="50" y2="38" stroke="#64748b" strokeWidth="1.5" />
        <line x1="30" y1="46" x2="44" y2="46" stroke="#64748b" strokeWidth="1.5" />
      </svg>
    );
  if (name === "spring")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <g fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round">
          <path d="M20 20 Q60 20 60 28 Q20 28 20 36 Q60 36 60 44 Q20 44 20 52 Q60 52 60 60 Q20 60 20 68" />
        </g>
        <circle cx="20" cy="20" r="3" fill="#1e3a8a" />
        <circle cx="20" cy="68" r="3" fill="#1e3a8a" />
      </svg>
    );
  if (name === "cycle")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <circle cx="22" cy="52" r="16" fill="none" stroke="#475569" strokeWidth="3" />
        <circle cx="58" cy="52" r="16" fill="none" stroke="#475569" strokeWidth="3" />
        <circle cx="22" cy="52" r="4" fill="#1e3a8a" />
        <circle cx="58" cy="52" r="4" fill="#1e3a8a" />
        <path d="M22 52 L42 34 L58 52 M42 34 L36 22" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <circle cx="36" cy="18" r="3" fill="#64748b" />
      </svg>
    );
  if (name === "saw")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <circle cx="40" cy="40" r="26" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        <circle cx="40" cy="40" r="6" fill="#1e3a8a" />
        <path d="M40 14 L44 8 L48 14 L54 8 L58 14 L64 10 L66 16" stroke="#475569" strokeWidth="2" strokeLinejoin="round" fill="none" />
        <path d="M40 66 L36 72 L32 66 L26 72 L22 66 L16 70 L14 64" stroke="#475569" strokeWidth="2" strokeLinejoin="round" fill="none" />
      </svg>
    );
  if (name === "gear")
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16">
        <path d="M40 10 L46 10 L48 18 L52 20 L60 16 L64 20 L60 28 L62 32 L70 34 L70 42 L62 44 L60 48 L64 56 L58 60 L50 56 L46 58 L44 66 L36 66 L34 58 L30 56 L22 60 L18 56 L22 48 L20 44 L12 42 L12 34 L20 32 L22 28 L18 20 L22 16 L30 20 L34 18 L36 10 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="41" cy="38" r="8" fill="#1e3a8a" />
      </svg>
    );
  return <div className="h-16 w-16 rounded-full bg-slate-200" />;
}
