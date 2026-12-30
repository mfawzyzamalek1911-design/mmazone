import { Link } from 'react-router-dom';

export function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="aurora-panel flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center sm:px-10">
      {Icon && (
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2563EB]/35 bg-gradient-to-br from-[#2563EB]/20 to-[#06B6D4]/20 text-[#67E8F9]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-xl font-bold text-white">{title}</h3>
      {description && <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#94A3B8] sm:text-base">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="aurora-btn-primary mt-7 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold focus-ring">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="aurora-btn-secondary mt-7 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold focus-ring"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
