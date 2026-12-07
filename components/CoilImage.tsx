export default function CoilImage({ color, size = "md" }: { color: string; size?: "sm" | "md" | "lg" }) {
  const isBlue = color.toUpperCase() === "BLUE";
  const palette = isBlue
    ? { light: "#3b82f6", mid: "#1e40af", dark: "#0c1e3d", edge: "#1e3a8a", highlight: "#93c5fd" }
    : { light: "#e5e7eb", mid: "#94a3b8", dark: "#475569", edge: "#64748b", highlight: "#f8fafc" };

  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id={`coil-${color}-1`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={palette.highlight} stopOpacity="0.9" />
          <stop offset="50%" stopColor={palette.light} />
          <stop offset="100%" stopColor={palette.mid} />
        </radialGradient>
        <radialGradient id={`coil-${color}-2`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.dark} />
          <stop offset="100%" stopColor={palette.mid} />
        </radialGradient>
        <linearGradient id={`coil-${color}-side`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.dark} />
        </linearGradient>
      </defs>

      {/* Side body */}
      <rect x="30" y="85" width="180" height="45" fill={`url(#coil-${color}-side)`} rx="2" />
      {/* Side highlight */}
      <rect x="30" y="85" width="180" height="6" fill={palette.highlight} opacity="0.5" />

      {/* Bottom ellipse */}
      <ellipse cx="120" cy="130" rx="90" ry="30" fill={palette.edge} />

      {/* Top ellipse - main face */}
      <ellipse cx="120" cy="85" rx="90" ry="30" fill={`url(#coil-${color}-1)`} />

      {/* Coil ring layers */}
      <ellipse cx="120" cy="85" rx="72" ry="24" fill="none" stroke={palette.dark} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx="120" cy="85" rx="58" ry="19" fill="none" stroke={palette.dark} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx="120" cy="85" rx="44" ry="15" fill="none" stroke={palette.dark} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx="120" cy="85" rx="30" ry="10" fill="none" stroke={palette.dark} strokeWidth="1.5" opacity="0.6" />

      {/* Center hole */}
      <ellipse cx="120" cy="85" rx="18" ry="6" fill="#f8fafc" />
      <ellipse cx="120" cy="85" rx="18" ry="6" fill={`url(#coil-${color}-2)`} opacity="0.3" />
      <ellipse cx="120" cy="84" rx="12" ry="4" fill={palette.dark} opacity="0.6" />

      {/* Reflection highlight */}
      <ellipse cx="95" cy="75" rx="30" ry="8" fill="white" opacity="0.35" />
      <ellipse cx="100" cy="73" rx="15" ry="4" fill="white" opacity="0.5" />
    </svg>
  );
}
