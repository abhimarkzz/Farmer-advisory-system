import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../notifications/NotificationBell';

export default function TopBar({ title, subtitle }) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-earth-100 flex items-center justify-between px-6 sticky top-0 z-10">
      <div>
        <h1 className="font-display text-xl text-earth-900 leading-tight">{title}</h1>
        {subtitle && <p className="font-body text-xs text-earth-400">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-earth-300" />
          <input
            type="text"
            placeholder="Search…"
            className="pl-9 pr-4 py-2 rounded-xl border border-earth-200 bg-earth-50 text-sm font-body focus:outline-none focus:ring-2 focus:ring-forest-300 w-48"
          />
        </div>

        <NotificationBell />

        <div className="w-8 h-8 rounded-full bg-forest-600 flex items-center justify-center text-white font-display font-semibold text-sm">
          {user?.fullName?.[0]?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
