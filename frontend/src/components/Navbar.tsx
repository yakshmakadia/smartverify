import React, { useState } from 'react';
import {
  Building2,
  UserCheck,
  ChevronDown,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CloudThatLogo } from './CloudThatLogo';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#050811]/80 backdrop-blur-2xl border-b border-zinc-200/80 dark:border-white/[0.08] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Active Portal Indicator */}
          <div className="flex items-center space-x-3.5">
            <CloudThatLogo size="sm" showText={true} />
            <div className="hidden sm:block h-5 w-px bg-zinc-200" />
            <div>
              <p className="text-[11px] text-zinc-600 font-medium">
                {user?.role === 'HR' ? 'HR Management & Approval Cockpit' : 'Employee Onboarding & Document Portal'}
              </p>
            </div>
          </div>

          {/* Right Controls: Portal Badge + User Info & Logout */}
          <div className="flex items-center space-x-3">
            {/* Active Portal Badge */}
            <div className="hidden sm:flex items-center space-x-1.5 text-xs font-semibold">
              {user?.role === 'HR' ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-500/20 font-mono text-[11px]">
                  <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>HR Portal</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/20 font-mono text-[11px]">
                  <UserCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Employee Portal</span>
                </div>
              )}
            </div>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2.5 px-3 py-1.5 bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200/80 dark:hover:bg-white/[0.12] rounded-xl text-xs font-medium text-zinc-800 dark:text-zinc-100 transition border border-zinc-200/80 dark:border-white/[0.08]"
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs ${
                    user?.role === 'HR' ? 'bg-blue-600' : 'bg-sky-600'
                  }`}
                >
                  {user?.name ? user.name.charAt(0) : 'U'}
                </div>
                <div className="text-left hidden md:block">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100 leading-tight truncate max-w-[140px]">
                    {user?.name}
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    {user?.role === 'HR' ? 'HR Specialist' : 'Candidate'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-white/95 dark:bg-[#0c101d]/95 backdrop-blur-2xl rounded-2xl shadow-xl border border-zinc-200/80 dark:border-white/[0.1] py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="px-3.5 py-2 border-b border-zinc-100 dark:border-white/[0.08]">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      {user?.name}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">{user?.email}</p>
                    <span
                      className={`inline-block mt-1 text-[9px] px-2 py-0.5 rounded font-mono font-medium ${
                        user?.role === 'HR'
                          ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-500/20'
                          : 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-200/60 dark:border-sky-500/20'
                      }`}
                    >
                      {user?.role === 'HR' ? 'HR Administrator' : 'Employee Account'}
                    </span>
                  </div>

                  <div className="pt-1 border-t border-zinc-100 dark:border-white/[0.08] px-2">
                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center space-x-2 px-2.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
