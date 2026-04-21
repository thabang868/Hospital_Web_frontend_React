export default function Card({
  title,
  description,
  footer,
  children,
  className = '',
  gradient = false,
  hover = false,
  onClick,
  ...props
}) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all duration-300 ${
        hover || onClick ? 'hover:shadow-lg hover:scale-[1.01] cursor-pointer' : ''
      } ${className}`}
      onClick={onClick}
      {...props}
    >
      {gradient && (
        <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
      )}
      {(title || description) && (
        <div className="px-6 py-4 border-b border-slate-100">
          {title && (
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
          )}
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
      )}
      <div className="px-6 py-5">{children}</div>
      {footer && (
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
          {footer}
        </div>
      )}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`px-6 py-4 border-b border-slate-100 ${className}`}>{children}</div>;
}

export function CardBody({ children, className = '' }) {
  return <div className={`px-6 py-5 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return <div className={`px-6 py-4 border-t border-slate-100 ${className}`}>{children}</div>;
}
