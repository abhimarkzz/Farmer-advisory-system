import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Wheat,
  BookOpen,
  TrendingUp,
  CloudSun,
  Users,
  Settings,
  LogOut,
  Sprout,
} from 'lucide-react';

const farmerLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/my-crops', icon: Sprout, label: 'My Crops' },
  { to: '/advisories', icon: BookOpen, label: 'Advisories' },
  { to: '/market-prices', icon: TrendingUp, label: 'Market Prices' },
  { to: '/weather', icon: CloudSun, label: 'Weather' },
];

const expertLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/crops', icon: Wheat, label: 'Crop Catalogue' },
  { to: '/advisories', icon: BookOpen, label: 'Advisories' },
  { to: '/market-prices', icon: TrendingUp, label: 'Market Prices' },
  { to: '/weather', icon: CloudSun, label: 'Weather' },
];

const adminLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/crops', icon: Wheat, label: 'Crops' },
  { to: '/advisories', icon: BookOpen, label: 'Advisories' },
  { to: '/market-prices', icon: TrendingUp, label: 'Market Prices' },
  { to: '/weather', icon: CloudSun, label: 'Weather' },
];

function getLinks(role) {
  if (role === 'ADMIN') return adminLinks;
  if (role === 'EXPERT') return expertLinks;
  return farmerLinks;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = getLinks(user?.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-forest-800 flex flex-col">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-forest-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-amber-400 rounded-xl flex items-center justify-center text-forest-900 font-display font-bold text-lg">
            K
          </div>
          <div>
            <p className="font-display text-white font-semibold leading-tight">KisanSathi</p>
            <p className="font-body text-forest-300 text-xs">Farmer Advisory</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-forest-700">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-forest-700/50">
          <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-forest-900 font-display font-semibold text-sm">
            {user?.fullName?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-body text-white text-sm font-medium truncate">{user?.fullName}</p>
            <p className="font-body text-forest-300 text-xs capitalize">
              {user?.role?.toLowerCase()}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl font-body text-sm font-medium transition-all duration-150 ${
                isActive ? 'nav-link-active' : 'nav-link'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-forest-700 space-y-1">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-body text-sm text-forest-200 hover:bg-red-600/30 hover:text-red-200 transition-all duration-150"
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
