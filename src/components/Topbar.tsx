import React, { useState } from 'react';
import { Bell, ShieldCheck, Menu, Sun, Moon, X, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface TopbarProps {
  pageTitle: string;
  onLogout: () => void;
  onGoHome?: () => void;
  onToggleMobileMenu?: () => void;
  onBackToPortalHome?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ 
  pageTitle, 
  onLogout,
  onGoHome,
  onToggleMobileMenu,
  onBackToPortalHome
}) => {
  const { currentUser, switchUser, school, theme, toggleTheme, announcements } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [markedRead, setMarkedRead] = useState(false);

  return (
    <header className="h-16 bg-white dark:bg-[#0E1A29] border-b border-[#E3EAF0] dark:border-[#2E1A20] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs transition-colors duration-200">
      {/* Title & Mobile Menu Toggle */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Page Title: Larger & Sharper */}
        <h1 className="hidden md:block text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0 truncate tracking-tight">
          {pageTitle}
        </h1>
        <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
          <ShieldCheck className="w-3.5 h-3.5" />
          Tenant: {school.code}
        </span>
      </div>

      {/* Center: Admin, Teacher, Student Role Switcher (Center Aligned) */}
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center bg-slate-100/90 dark:bg-white/10 backdrop-blur-md border border-slate-200/80 dark:border-white/15 p-0.5 rounded-full shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-2 hidden xl:inline">
            Role:
          </span>
          {(['ADMIN', 'TEACHER', 'STUDENT'] as const).map((r) => {
            const isActive = currentUser.role === r;
            const labels = { ADMIN: 'Admin', TEACHER: 'Teacher', STUDENT: 'Student' };
            const activeColors = {
              ADMIN: 'bg-[#6B1D2F] text-white shadow-xs',
              TEACHER: 'bg-[#6B1D2F] text-white shadow-xs',
              STUDENT: 'bg-[#6B1D2F] text-white shadow-xs',
            };
            return (
              <button
                key={r}
                onClick={() => switchUser(r)}
                className={`px-2 py-0.5 sm:px-3 sm:py-1 text-[10.5px] sm:text-xs font-bold rounded-full transition-all duration-200 cursor-pointer active:scale-90 hover:scale-[1.04] ${
                  isActive
                    ? `${activeColors[r]} font-black scale-[1.02]`
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10'
                }`}
              >
                {labels[r]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Actions: Theme Toggle + Notification + Logout */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Theme Toggle Button (Light/Dark Mode) with micro-interaction */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 transition-all active:scale-90 cursor-pointer"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
        >
          {theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 transition-transform duration-300 hover:rotate-45" />
          ) : (
            <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 transition-transform duration-300 hover:-rotate-12" />
          )}
        </button>

        {/* Notification Bell with Practical Popover */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(prev => !prev)}
            aria-label="Notifications"
            className="relative w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 transition-all active:scale-90 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {!markedRead && announcements.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6B1D2F] ring-2 ring-white dark:ring-[#0E1A29]" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#1A1114] rounded-2xl shadow-2xl border border-rose-100 dark:border-[#2E1A20] z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-rose-100/80 dark:border-[#2E1A20] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#6B1D2F] dark:text-rose-400" />
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">Notifications</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMarkedRead(true)}
                    className="text-[11px] font-semibold text-[#6B1D2F] dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark read</span>
                  </button>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-rose-50 dark:divide-white/5">
                {announcements.slice(0, 5).map((ann) => (
                  <div key={ann.id} className="px-4 py-3 hover:bg-rose-50/50 dark:hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                      <span className="font-bold text-[#6B1D2F] dark:text-rose-400 uppercase">{ann.category}</span>
                      <span>{ann.publishedDate}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-800 dark:text-white line-clamp-1">{ann.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">{ann.author}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Logout / Switch Account - Hidden on phones to keep topbar uncluttered */}
        <button
          onClick={onLogout}
          title="Sign out & return to login"
          className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 transition-all active:scale-95 cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
};
