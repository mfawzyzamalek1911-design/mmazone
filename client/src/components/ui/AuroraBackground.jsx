export function AuroraBackground({ intensity = 'default' }) {
  const opacityClass = intensity === 'subtle' ? 'opacity-60' : 'opacity-90';
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#080F1F]" aria-hidden="true">
      {/* Primary cobalt aurora bloom */}
      <div
        className={`animate-aurora-drift absolute -top-36 start-[8%] h-[520px] w-[520px] rounded-full bg-[#2563EB]/25 blur-[120px] ${opacityClass}`}
      />
      {/* Secondary cyan aurora bloom */}
      <div
        className={`animate-aurora-drift-slow absolute top-[12%] end-[4%] h-[440px] w-[440px] rounded-full bg-[#06B6D4]/20 blur-[120px] ${opacityClass}`}
      />
      {/* Deep horizon wash */}
      <div
        className={`absolute bottom-[-180px] start-[32%] h-[480px] w-[680px] rounded-full bg-[#2563EB]/14 blur-[140px] ${opacityClass}`}
      />
      {/* Subtle radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(8,15,31,0.55)_78%,rgba(8,15,31,0.92)_100%)]" />
    </div>
  );
}
