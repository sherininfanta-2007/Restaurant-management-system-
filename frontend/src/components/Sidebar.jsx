import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  UtensilsCrossed, 
  Users, 
  Table2, 
  ChefHat, 
  Receipt, 
  LayoutGrid,
  FileSpreadsheet
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const links = [];

  if (user.role === 'admin') {
    links.push(
      { to: '/admin', label: 'Admin Dashboard', icon: <LayoutGrid className="h-5 w-5" /> },
      { to: '/staff', label: 'Staff view', icon: <Table2 className="h-5 w-5" /> },
      { to: '/kitchen', label: 'Kitchen view', icon: <ChefHat className="h-5 w-5" /> }
    );
  } else if (user.role === 'staff') {
    links.push(
      { to: '/staff', label: 'Tables & Orders', icon: <Table2 className="h-5 w-5" /> }
    );
  } else if (user.role === 'kitchen') {
    links.push(
      { to: '/kitchen', label: 'Kitchen Board', icon: <ChefHat className="h-5 w-5" /> }
    );
  }

  return (
    <aside className="w-64 border-r border-slate-200 bg-white h-[calc(100vh-4rem)] p-4 hidden md:flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Navigation</p>
          <div className="mt-2 space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-500/10'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {user.role === 'admin' && (
          <div>
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Database Links</p>
            <div className="mt-2 text-xs text-slate-500 px-3 py-2 bg-slate-50 rounded-lg space-y-2">
              <p>📍 Admin panel manages the full menu, tables database, and active workforce.</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-slate-50 rounded-xl">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Status</div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold text-slate-700">Connected to Local</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
