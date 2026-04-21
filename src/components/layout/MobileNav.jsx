import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Stethoscope, MapPin, Pill, ShieldAlert } from 'lucide-react';

const tabs = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/symptoms', label: 'Symptoms', icon: Stethoscope },
  { to: '/map', label: 'Map', icon: MapPin },
  { to: '/medications', label: 'Meds', icon: Pill },
  { to: '/emergency', label: 'SOS', icon: ShieldAlert },
];

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      <div className="bg-white/90 backdrop-blur-xl border-t border-slate-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-around h-16 px-1 max-w-lg mx-auto">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl min-w-0 transition-all duration-200 ${
                  isActive
                    ? 'text-blue-600 scale-105'
                    : 'text-slate-400 hover:text-slate-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1 rounded-lg transition-all duration-200 ${isActive ? 'bg-blue-50' : ''}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className={`text-[10px] font-semibold tracking-wide ${isActive ? '' : 'font-medium'}`}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
