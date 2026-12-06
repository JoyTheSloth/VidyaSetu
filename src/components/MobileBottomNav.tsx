import React from 'react';
import { Home, BookOpen, FileText, Send, User } from 'lucide-react';
import { Role } from '../types';

interface MobileBottomNavProps {
  currentTab: string;
  role: Role;
  onNavigate: (tab: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  role,
  onNavigate,
}) => {
  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: currentTab === 'dashboard',
      targetTab: 'dashboard',
    },
    {
      id: 'classes',
      label: 'Classes',
      icon: BookOpen,
      isActive: ['timetable', 'student_timetable', 'teacher_schedule', 'academics'].includes(currentTab),
      targetTab: role === 'STUDENT' ? 'student_timetable' : (role === 'TEACHER' ? 'teacher_schedule' : 'timetable'),
    },
    {
      id: 'notes',
      label: 'Notes',
      icon: FileText,
      isActive: ['materials', 'teacher_materials', 'homework', 'student_homework'].includes(currentTab),
      targetTab: role === 'TEACHER' ? 'teacher_materials' : 'materials',
    },
    {
      id: 'notices',
      label: 'Notices',
      icon: Send,
      isActive: currentTab === 'announcements',
      targetTab: 'announcements',
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      isActive: currentTab === 'edit_profile',
      targetTab: 'edit_profile',
    },
  ];

  return (
    <nav className="fixed bottom-4 inset-x-3 max-w-md mx-auto z-40 rounded-full bg-white/75 dark:bg-[#1A1114]/75 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-xl shadow-rose-950/10 px-4 py-3 select-none">
      <div className="grid grid-cols-5 items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.targetTab)}
              className="flex flex-col items-center justify-center py-1 gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <Icon
                className={`w-5 h-5 transition-colors ${
                  item.isActive
                    ? 'text-[#6B1D2F] dark:text-rose-400 fill-[#6B1D2F] dark:fill-rose-400 stroke-[2]'
                    : 'text-slate-600 dark:text-slate-400 stroke-[1.75]'
                }`}
              />
              <span
                className={`text-[10.5px] leading-none transition-colors ${
                  item.isActive
                    ? 'font-bold text-[#6B1D2F] dark:text-rose-400'
                    : 'font-medium text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
