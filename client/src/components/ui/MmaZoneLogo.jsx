// MMA Zone brand mark, inlined from the owner's vector artwork (public/brand/*.svg).
// Full mark for large sizes; compact mark below 48px where the three cyan bars would merge.

const FULL_WHITE = [
  'M0,182 L98,103.6 L98,145.6 L52.5,182 L98,218.4 L98,260.4 Z',
  'M66,2 L196,106 L196,146 L100,69.2 L100,93.2 L66,120.4 Z',
  'M341,45 L341,128.4 L408,182 L309,261.2 L309,219.2 L355.5,182 L309,144.8 L309,113.4 L204,197.4 L204,155.4 Z',
  'M261,172 L292,147.2 L292,267 L261,291.8 Z',
];

const FULL_CYAN = [
  'M115,92 L204,163.2 L204,203.2 L148,158.4 L148,291 L98,251 L98,220 L115,220 Z',
  'M212,69 L245,69 L245,120.6 L212,147 Z',
  'M261,34 L294,34 L294,76.6 L261,103 Z',
  'M310,0 L343,0 L343,31.6 L310,58 Z',
];

const COMPACT_WHITE = FULL_WHITE;

const COMPACT_CYAN = [
  'M115,92 L204,163.2 L204,203.2 L148,158.4 L148,291 L98,251 L98,220 L115,220 Z',
  'M306,4 L349,4 L349,37.6 L306,72 Z',
];

const PALETTES = {
  dark: { primary: '#FFFFFF', accent: '#00C8B4' },
  light: { primary: '#050A16', accent: '#00C8B4' },
};

export function MmaZoneMark({ size = 36, variant = 'dark', className = '', title = 'MMA Zone' }) {
  const compact = size < 48;
  const colors = PALETTES[variant] || PALETTES.dark;
  const white = compact ? COMPACT_WHITE : FULL_WHITE;
  const cyan = compact ? COMPACT_CYAN : FULL_CYAN;

  return (
    <svg
      viewBox="0 0 408 292"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
      style={{ height: size, width: 'auto' }}
      className={className}
    >
      <g>
        <g fill={colors.primary}>
          {white.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill={colors.accent}>
          {cyan.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
    </svg>
  );
}

export function MmaZoneLogo({ size = 36, compact = false, variant = 'dark', className = '', tagline = true }) {
  return (
    <span className={`inline-flex select-none items-center gap-3 ${className}`}>
      <MmaZoneMark size={size} variant={variant} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-lg font-extrabold tracking-[0.14em] ${
              variant === 'light' ? 'text-[#050A16]' : 'text-white'
            }`}
          >
            MMA Zone
          </span>
          {tagline && (
            <span
              className={`mt-1 text-[10px] font-medium uppercase tracking-[0.16em] ${
                variant === 'light' ? 'text-[#5A6A8C]' : 'text-[#A7B4D1]'
              }`}
            >
              Tech &amp; Business
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export default MmaZoneLogo;
