import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

const variants = {
  info: {
    icon: Info,
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
    iconClass: 'text-sky-500',
  },
  success: {
    icon: CheckCircle,
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconClass: 'text-emerald-500',
  },
  warning: {
    icon: AlertTriangle,
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    iconClass: 'text-amber-500',
  },
  error: {
    icon: AlertCircle,
    classes: 'bg-red-50 text-red-800 border-red-200',
    iconClass: 'text-red-500',
  },
};

export default function Alert({ variant = 'info', title, children, onClose, className = '' }) {
  const { icon: Icon, classes, iconClass } = variants[variant] || variants.info;

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border animate-slideDown ${classes} ${className}`}>
      <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${iconClass}`} />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold text-sm">{title}</p>}
        {children && <div className="text-sm mt-0.5">{children}</div>}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/5 transition-colors flex-shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
