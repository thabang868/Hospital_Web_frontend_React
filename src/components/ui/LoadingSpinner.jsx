export default function LoadingSpinner({ size = 'md', className = '', message }) {
  const sizeMap = {
    sm: 'h-6 w-6 border-2',
    md: 'h-10 w-10 border-3',
    lg: 'h-14 w-14 border-4',
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-4 py-12 ${className}`}>
      <div className="relative">
        <div
          className={`${sizeMap[size]} rounded-full border-slate-200 border-t-blue-600 animate-spin`}
        />
        <div
          className={`absolute inset-0 ${sizeMap[size]} rounded-full border-transparent border-r-indigo-500 animate-spin`}
          style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}
        />
      </div>
      {message && <p className="text-sm font-medium text-slate-500">{message}</p>}
    </div>
  );
}
