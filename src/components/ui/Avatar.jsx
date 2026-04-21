import { getInitials } from '../../utils/formatters';

const sizeMap = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

const gradients = [
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-cyan-500 to-blue-600',
];

function getGradient(name) {
  if (!name) return gradients[0];
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return gradients[hash % gradients.length];
}

export default function Avatar({ src, name, firstName, lastName, size = 'md', className = '' }) {
  const displayName = name || `${firstName || ''} ${lastName || ''}`.trim();
  const initials = name
    ? name.split(' ').map((n) => n.charAt(0).toUpperCase()).slice(0, 2).join('')
    : getInitials(firstName, lastName);

  if (src) {
    return (
      <img
        src={src}
        alt={displayName}
        className={`rounded-full object-cover ring-2 ring-white shadow-sm ${sizeMap[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`rounded-full bg-gradient-to-br ${getGradient(displayName)} text-white flex items-center justify-center font-semibold ring-2 ring-white shadow-sm ${sizeMap[size]} ${className}`}
    >
      {initials || '?'}
    </div>
  );
}
