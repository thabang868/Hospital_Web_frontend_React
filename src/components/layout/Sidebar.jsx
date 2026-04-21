import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Stethoscope,
  Pill,
  Users,
  MapPin,
  ShieldAlert,
  Heart,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/symptoms', label: 'Symptom Checker', icon: Stethoscope },
  { to: '/medications', label: 'Medications', icon: Pill },
  { to: '/family', label: 'Family', icon: Users },
  { to: '/map', label: 'Healthcare Map', icon: MapPin },
  { to: '/emergency', label: 'Emergency', icon: ShieldAlert },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-72 bg-white/80 backdrop-blur-xl border-r border-slate-100 h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text">HealthNav</h1>
            <p className="text-[10px] font-medium text-slate-400 tracking-wide uppercase">Smart Healthcare Navigator</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-l-[3px] border-blue-600 pl-3'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] flex-shrink-0 transition-colors" />
            <span>{label}</span>
            {to === '/emergency' && (
              <span className="ml-auto w-2 h-2 rounded-full bg-red-400 animate-pulse-gentle" />
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
