const variantMap = {
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  danger: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  default: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200',
  blue: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
  purple: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  orange: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
  green: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  red: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  yellow: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  gray: 'bg-slate-50 text-slate-600 ring-1 ring-slate-200',
};

export default function Badge({ children, variant = 'default', color, className = '' }) {
  const resolvedVariant = color || variant;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold tracking-wide ${variantMap[resolvedVariant] || variantMap.default} ${className}`}
    >
      {children}
    </span>
  );
}
