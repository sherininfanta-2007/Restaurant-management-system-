import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, ChefHat, LayoutDashboard, ClipboardList } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <LayoutDashboard className="h-5 w-5 text-amber-500" />;
      case 'kitchen':
        return <ChefHat className="h-5 w-5 text-emerald-500" />;
      default:
        return <ClipboardList className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <nav className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white shadow-md shadow-amber-500/20">
          <ChefHat className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-800 tracking-wide">GustoRMS</h1>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Restaurant System</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 border-r border-slate-200 pr-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <User className="h-4 w-4" />
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-slate-700">{user.name}</div>
            <div className="flex items-center justify-end gap-1 text-xs font-semibold capitalize text-slate-400">
              {getRoleIcon(user.role)}
              <span>{user.role}</span>
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-all duration-200"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
