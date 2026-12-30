export function MmaZoneLogo({ compact = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] p-[1px] shadow-glow">
        <span className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#080F1F]/90">
          <svg
            viewBox="0 0 28 28"
            className="h-5 w-5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="mmazoneMarkGrad" x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60A5FA" />
                <stop offset="1" stopColor="#06B6D4" />
              </linearGradient>
            </defs>
            <path
              d="M6 21V7L19 21V7"
              stroke="url(#mmazoneMarkGrad)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="22.5" cy="7.5" r="2.2" fill="#06B6D4" />
          </svg>
        </span>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-[0.14em] text-white">MMA Zone</span>
          <span className="mt-1 text-[10px] font-medium tracking-[0.16em] text-[#94A3B8] uppercase">
            Tech &amp; Business
          </span>
        </span>
      )}
    </span>
  );
}
