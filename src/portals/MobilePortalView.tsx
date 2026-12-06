import React, { useState } from 'react';
import { 
  Menu, Search, Bell, BookOpen, 
  ChevronDown, ChevronUp, ChevronRight, X,
  Calendar, ClipboardList, MessageSquare, Edit3, UserCheck,
  GraduationCap, Award, FileText, CreditCard, Target,
  Sun, Moon, Shield, Bus, Video, Zap, User
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import { EditProfileModal } from '../components/EditProfileModal';

interface MobilePortalViewProps {
  onNavigate: (tab: string) => void;
  onGoHome: () => void;
  onToggleSidebar?: () => void;
}

export const MobilePortalView: React.FC<MobilePortalViewProps> = ({
  onNavigate,
  onGoHome,
  onToggleSidebar
}) => {
  const { currentUser, switchUser, announcements, theme, toggleTheme, students, attendance } = useApp();
  const [isCategoryExpanded, setIsCategoryExpanded] = useState<boolean>(false);
  const [showSearchModal, setShowSearchModal] = useState<boolean>(false);
  const [showNotificationModal, setShowNotificationModal] = useState<boolean>(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Greeting by hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // User display name
  const getUserDisplayName = () => {
    return currentUser.name || (currentUser.role === 'STUDENT' ? 'Anoop Awasthi' : currentUser.role === 'TEACHER' ? 'Mrs. Sunita Mukherjee' : 'Dr. Rajesh Sharma');
  };

  // Role-adaptive categories with soft pastel squircle tiles
  const getCategoryItems = () => {
    if (currentUser.role === 'STUDENT') {
      return [
        {
          id: 'assignments',
          title: 'Assignments',
          tab: 'student_homework',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#D6E4FF] dark:bg-blue-950/60 flex items-center justify-center shadow-2xs">
              <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
                <rect x="8" y="6" width="20" height="25" rx="4" fill="#2563EB" />
                <rect x="13" y="4" width="10" height="4.5" rx="2.2" fill="#1D4ED8" />
                <circle cx="13" cy="14.5" r="1.5" fill="#FFFFFF" />
                <rect x="16.5" y="13.5" width="7.5" height="2" rx="1" fill="#FFFFFF" />
                <circle cx="13" cy="19.5" r="1.5" fill="#FFFFFF" />
                <rect x="16.5" y="18.5" width="7.5" height="2" rx="1" fill="#FFFFFF" />
                <circle cx="13" cy="24.5" r="1.5" fill="#FFFFFF" />
                <rect x="16.5" y="23.5" width="5.5" height="2" rx="1" fill="#FFFFFF" />
              </svg>
            </div>
          ),
        },
        {
          id: 'timetable',
          title: 'Time Table',
          tab: 'student_timetable',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#FFE4CC] dark:bg-orange-950/60 flex items-center justify-center shadow-2xs">
              <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
                <rect x="6" y="7" width="24" height="23" rx="4.5" fill="#F97316" />
                <rect x="11" y="4" width="3" height="5" rx="1.5" fill="#EA580C" />
                <rect x="22" y="4" width="3" height="5" rx="1.5" fill="#EA580C" />
                <rect x="9" y="14" width="18" height="13" rx="2.5" fill="#FFFFFF" />
                <rect x="12" y="17" width="3" height="3" rx="0.8" fill="#F97316" />
                <rect x="16.5" y="17" width="3" height="3" rx="0.8" fill="#F97316" />
                <rect x="21" y="17" width="3" height="3" rx="0.8" fill="#F97316" />
                <rect x="12" y="21.5" width="3" height="3" rx="0.8" fill="#F97316" />
                <rect x="16.5" y="21.5" width="3" height="3" rx="0.8" fill="#F97316" />
              </svg>
            </div>
          ),
        },
        {
          id: 'my_attendance',
          title: 'My Attendance',
          tab: 'student_attendance',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#FFD6EE] dark:bg-pink-950/60 flex items-center justify-center shadow-2xs">
              <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
                <circle cx="14.5" cy="12" r="4.5" fill="#C026D3" />
                <path d="M6.5 26C6.5 21.6 10.1 18 14.5 18C18.9 18 22.5 21.6 22.5 26V28H6.5V26Z" fill="#C026D3" />
                <circle cx="24" cy="13.5" r="3.5" fill="#A21CAF" />
                <path d="M21.5 28H29.5V26C29.5 22.7 27.1 20 24 19.5" fill="#A21CAF" />
              </svg>
            </div>
          ),
        },
        {
          id: 'van_tracking',
          title: 'Van Tracking',
          tab: 'van_location',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#D8F5EA] dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400 flex items-center justify-center shadow-2xs">
              <Bus className="w-6 h-6" />
            </div>
          ),
        },
        {
          id: 'messages',
          title: 'Messages',
          tab: 'chat',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#EAE2FF] dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shadow-2xs">
              <MessageSquare className="w-6 h-6" />
            </div>
          ),
        },
        {
          id: 'assessment',
          title: 'Report Card',
          tab: 'student_results',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#FFE0E3] dark:bg-rose-950/60 text-[#E11D48] dark:text-rose-400 flex items-center justify-center shadow-2xs">
              <Award className="w-6 h-6" />
            </div>
          ),
        },
        {
          id: 'payroll',
          title: 'Fee Payment',
          tab: 'student_fees',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#FFF3C4] dark:bg-amber-950/60 text-[#D97706] dark:text-amber-400 flex items-center justify-center shadow-2xs">
              <CreditCard className="w-6 h-6" />
            </div>
          ),
        },
        {
          id: 'study_notes',
          title: 'Study Notes',
          tab: 'materials',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#EDE4FF] dark:bg-purple-950/60 text-[#7C3AED] dark:text-purple-400 flex items-center justify-center shadow-2xs">
              <BookOpen className="w-6 h-6" />
            </div>
          ),
        },
        {
          id: 'my_performance',
          title: 'Performance',
          tab: 'student_dashboard',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#FFE0E3] dark:bg-rose-950/60 text-[#6B1D2F] dark:text-rose-400 flex items-center justify-center shadow-2xs">
              <Target className="w-6 h-6" />
            </div>
          ),
        },
        {
          id: 'teacher_chat',
          title: 'Announcements',
          tab: 'announcements',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#FFF3C4] dark:bg-amber-950/60 text-[#D97706] dark:text-amber-400 flex items-center justify-center shadow-2xs">
              <Bell className="w-6 h-6" />
            </div>
          ),
        },
        {
          id: 'student_id',
          title: 'My Profile',
          tab: 'student_dashboard',
          icon: (
            <div className="w-16 h-[52px] rounded-2xl bg-[#D8F5EA] dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400 flex items-center justify-center shadow-2xs">
              <GraduationCap className="w-6 h-6" />
            </div>
          ),
        },
      ];
    }

    // Admin & Teacher Categories (exact 8-tile solid-filled 3D-style icons matching reference)
    return [
      {
        id: 'teacher_panel',
        title: 'Teacher Panel',
        tab: currentUser.role === 'TEACHER' ? 'teacher_attendance' : 'teachers',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#E9D8FD] dark:bg-purple-950/60 flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
              <rect x="4" y="9" width="20" height="18" rx="5" fill="#6D28D9" />
              <path d="M24 14.5L31 10.5C31.8 10 32.5 10.6 32.5 11.5V24.5C32.5 25.4 31.8 26 31 25.5L24 21.5V14.5Z" fill="#5B21B6" />
              <path d="M12.5 14.5L17.5 18L12.5 21.5V14.5Z" fill="#FFFFFF" />
            </svg>
          </div>
        ),
      },
      {
        id: 'assignments',
        title: 'Assignments',
        tab: currentUser.role === 'TEACHER' ? 'teacher_homework' : 'student_homework',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#D6E4FF] dark:bg-blue-950/60 flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
              <rect x="8" y="6" width="20" height="25" rx="4" fill="#2563EB" />
              <rect x="13" y="4" width="10" height="4.5" rx="2.2" fill="#1D4ED8" />
              <circle cx="13" cy="14.5" r="1.5" fill="#FFFFFF" />
              <rect x="16.5" y="13.5" width="7.5" height="2" rx="1" fill="#FFFFFF" />
              <circle cx="13" cy="19.5" r="1.5" fill="#FFFFFF" />
              <rect x="16.5" y="18.5" width="7.5" height="2" rx="1" fill="#FFFFFF" />
              <circle cx="13" cy="24.5" r="1.5" fill="#FFFFFF" />
              <rect x="16.5" y="23.5" width="5.5" height="2" rx="1" fill="#FFFFFF" />
            </svg>
          </div>
        ),
      },
      {
        id: 'timetable',
        title: 'Time Table',
        tab: currentUser.role === 'TEACHER' ? 'teacher_schedule' : 'timetable',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#FFE4CC] dark:bg-orange-950/60 flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
              <rect x="6" y="7" width="24" height="23" rx="4.5" fill="#F97316" />
              <rect x="11" y="4" width="3" height="5" rx="1.5" fill="#EA580C" />
              <rect x="22" y="4" width="3" height="5" rx="1.5" fill="#EA580C" />
              <rect x="9" y="14" width="18" height="13" rx="2.5" fill="#FFFFFF" />
              <rect x="12" y="17" width="3" height="3" rx="0.8" fill="#F97316" />
              <rect x="16.5" y="17" width="3" height="3" rx="0.8" fill="#F97316" />
              <rect x="21" y="17" width="3" height="3" rx="0.8" fill="#F97316" />
              <rect x="12" y="21.5" width="3" height="3" rx="0.8" fill="#F97316" />
              <rect x="16.5" y="21.5" width="3" height="3" rx="0.8" fill="#F97316" />
            </svg>
          </div>
        ),
      },
      {
        id: 'messages',
        title: 'Messages',
        tab: 'chat',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#E5DBFF] dark:bg-indigo-950/60 flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
              <path d="M6 10C6 7.8 7.8 6 10 6H26C28.2 6 30 7.8 30 10V22C30 24.2 28.2 26 26 26H14L8 31V26H10C7.8 26 6 24.2 6 22V10Z" fill="#5B21B6" />
              <rect x="11.5" y="12.5" width="13" height="2.5" rx="1.25" fill="#FFFFFF" />
              <rect x="11.5" y="17.5" width="9.5" height="2.5" rx="1.25" fill="#FFFFFF" />
            </svg>
          </div>
        ),
      },
      {
        id: 'mark_attendance',
        title: 'Mark Attendance',
        tab: currentUser.role === 'TEACHER' ? 'teacher_attendance' : 'attendance',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#FFEBB3] dark:bg-amber-950/60 flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
              <path d="M23.5 6.5L29.5 12.5L14.5 27.5H8.5V21.5L23.5 6.5Z" fill="#F59E0B" />
              <path d="M21 9L27 15" stroke="#FFFFFF" strokeWidth="2" />
              <rect x="8.5" y="29" width="19" height="2.5" rx="1.25" fill="#D97706" />
            </svg>
          </div>
        ),
      },
      {
        id: 'my_attendance',
        title: 'My Attendance',
        tab: 'attendance',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#FFD6EE] dark:bg-pink-950/60 flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
              <circle cx="14.5" cy="12" r="4.5" fill="#C026D3" />
              <path d="M6.5 26C6.5 21.6 10.1 18 14.5 18C18.9 18 22.5 21.6 22.5 26V28H6.5V26Z" fill="#C026D3" />
              <circle cx="24" cy="13.5" r="3.5" fill="#A21CAF" />
              <path d="M21.5 28H29.5V26C29.5 22.7 27.1 20 24 19.5" fill="#A21CAF" />
            </svg>
          </div>
        ),
      },
      {
        id: 'student_attendance',
        title: 'Student Directory',
        tab: 'students',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#C6F6E5] dark:bg-emerald-950/60 flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-sm" fill="none">
              <path d="M18 7L4 14L18 21L32 14L18 7Z" fill="#059669" />
              <path d="M9 17.5V24.5C9 26.8 13 29 18 29C23 29 27 26.8 27 24.5V17.5L18 22L9 17.5Z" fill="#047857" />
              <rect x="29.5" y="15" width="2" height="9" rx="1" fill="#047857" />
            </svg>
          </div>
        ),
      },
      {
        id: 'mark_entry',
        title: 'Mark Entry',
        tab: currentUser.role === 'TEACHER' ? 'teacher_marks' : 'academics',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#FFD1D6] dark:bg-rose-950/60 flex items-center justify-center shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-[#E11D48] text-white flex items-center justify-center font-black text-sm shadow-sm">
              A+
            </div>
          </div>
        ),
      },
      {
        id: 'assessment',
        title: 'Assessment',
        tab: 'academics',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#FCE0F3] dark:bg-pink-950/60 text-[#DB2777] dark:text-pink-400 flex items-center justify-center shadow-2xs">
            <Award className="w-6 h-6" />
          </div>
        ),
      },
      {
        id: 'my_performance',
        title: 'Performance',
        tab: 'dashboard',
        icon: (
          <div className="w-16 h-[52px] rounded-2xl bg-[#FFE0E3] dark:bg-rose-950/60 text-[#E11D48] dark:text-rose-400 flex items-center justify-center shadow-2xs">
            <Target className="w-6 h-6" />
          </div>
        ),
      },
    ];
  };

  // Student header metrics
  const studentRec =
    students.find((s) => s.name === currentUser.name) ||
    students.find((s) => `${s.class}-${s.section}` === `${currentUser.details?.classId}-${currentUser.details?.section}`);
  const studentClassLabel = studentRec
    ? `Class ${studentRec.class}-${studentRec.section}`
    : currentUser.details?.classId
    ? `Class ${currentUser.details.classId}`
    : 'Student';
  const studentRollNo = studentRec?.rollNo ?? currentUser.details?.rollNo;
  const studentAttendance =
    studentRec?.attendanceRate ??
    (() => {
      if (!studentRec) return null;
      const recs = attendance.filter((a) => a.studentId === studentRec.id);
      return recs.length ? Math.round((recs.filter((a) => a.status === 'Present').length / recs.length) * 100) : null;
    })();
  const studentFeeDue = studentRec ? Math.max(0, (studentRec.totalFee ?? 0) - (studentRec.paidFee ?? 0)) : 0;

  const categoryItems = getCategoryItems();

  // Alerts — live announcements scoped to the signed-in role, newest first
  const alertStyles = {
    Notice: { text: 'text-[#6B1D2F]', tile: 'bg-[#FFE4E6] dark:bg-rose-950/50', Icon: FileText },
    Event: { text: 'text-[#EA580C]', tile: 'bg-[#FFEDD5] dark:bg-orange-950/50', Icon: FileText },
    Holiday: { text: 'text-[#7C3AED]', tile: 'bg-[#EDE9FE] dark:bg-purple-950/50', Icon: Calendar },
    Emergency: { text: 'text-[#E11D48]', tile: 'bg-[#FFE4E6] dark:bg-rose-950/50', Icon: Shield },
  } as const;

  const alertsList = announcements
    .filter((a) => {
      if (a.audience === 'All' || currentUser.role === 'ADMIN') return true;
      if (currentUser.role === 'TEACHER') return a.audience === 'Teachers';
      return a.audience === 'Students' || a.audience === 'Class 10';
    })
    .slice()
    .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
    .slice(0, 4)
    .map((a) => {
      const style = alertStyles[a.category];
      return {
        id: a.id,
        title: a.title,
        author: a.author,
        date: new Date(a.publishedDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        badgeColor: style.text,
        tileColor: style.tile,
        Icon: style.Icon,
      };
    });

  const visibleCategories = isCategoryExpanded ? categoryItems : categoryItems.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#FAF7F5] dark:bg-[#0F0A0C] text-slate-800 dark:text-slate-100 pb-36 select-none transition-colors duration-200">
      
      {/* 1. Compact Curved Maroon Hero Header */}
      <div className="bg-[#6B1D2F] text-white pt-3.5 pb-12 px-4 rounded-b-[32px] shadow-md relative overflow-hidden">
        {/* Blended School Building Silhouette on Right */}
        <img
          src="/assets/campus_building.jpg"
          alt=""
          aria-hidden="true"
          className="absolute right-0 bottom-0 h-44 w-64 object-cover opacity-20 mix-blend-luminosity pointer-events-none select-none"
          style={{ maskImage: 'linear-gradient(to left, rgba(0,0,0,0.85), transparent)', WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.85), transparent)' }}
        />

        {/* Top App Bar */}
        <div className="flex items-center justify-between relative z-10 gap-2">
          {/* Left: Hamburger Button Only (School Logo is in Sidebar) */}
          <div className="flex items-center">
            <button
              onClick={onToggleSidebar}
              className="w-9 h-9 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer border border-white/15"
              aria-label="Open portal navigation drawer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Center: Admin, Teacher, Student Role Pill */}
          <div className="flex-1 flex items-center justify-center">
            <div className="flex items-center bg-black/25 backdrop-blur-md rounded-full p-0.5 border border-white/15 shadow-inner">
              {(['ADMIN', 'TEACHER', 'STUDENT'] as Role[]).map((r) => (
                <button
                  key={r}
                  onClick={() => switchUser(r)}
                  className={`px-3 py-1 text-[11px] font-bold rounded-full transition-all duration-200 cursor-pointer active:scale-95 ${
                    currentUser.role === r
                      ? 'bg-[#6B1D2F] text-white shadow-sm'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {r === 'ADMIN' ? 'Admin' : r === 'TEACHER' ? 'Teacher' : 'Student'}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Theme Toggle + Search + Notifications */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-9 h-9 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer border border-white/15"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-white" />
              )}
            </button>

            <button
              onClick={() => setShowNotificationModal(true)}
              className="w-9 h-9 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer border border-white/15 relative"
              aria-label="View notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-300 ring-2 ring-[#6B1D2F]"></span>
            </button>
          </div>
        </div>

        {/* User Greeting Area with Photo Avatar */}
        <div className="mt-6 relative z-10 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] sm:text-2xl font-black text-white m-0 tracking-tight leading-tight">
              Hi, {getUserDisplayName()}
            </h1>
            <p className="text-xs text-rose-100/95 font-medium mt-1 italic">
              {getGreeting()} • {currentUser.role === 'TEACHER' ? 'Faculty' : currentUser.role === 'STUDENT' ? studentClassLabel : 'Administrator'}
            </p>
          </div>

          {/* Clean Photo Avatar (Edit Profile is in Sidebar & Bottom Nav) */}
          <div className="shrink-0">
            <img
              src={currentUser.avatarUrl || (currentUser.role === 'TEACHER' ? '/assets/teacher_sunita.jpg' : '/assets/anoop_avatar.jpg')}
              alt={currentUser.name}
              className="w-12 h-12 rounded-2xl object-cover object-top border-2 border-white/80 shadow-lg"
            />
          </div>
        </div>

        {/* Student Status & Metrics Strip */}
        {currentUser.role === 'STUDENT' && (
          <div className="mt-3.5 pt-2.5 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs relative z-10">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider">
                {studentClassLabel}
              </span>
              {studentRollNo != null && (
                <span className="text-[11px] font-mono text-white/90">Roll #{studentRollNo}</span>
              )}
            </div>
            <div className="flex items-center gap-2 font-bold text-[11px]">
              {studentAttendance != null && (
                <>
                  <span className="text-emerald-200">{studentAttendance}% Attd</span>
                  <span>•</span>
                </>
              )}
              <span className={studentFeeDue > 0 ? 'text-amber-200' : 'text-emerald-200'}>
                {studentFeeDue > 0 ? `₹${studentFeeDue.toLocaleString('en-IN')} Due` : 'Fees Cleared'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 2. Compact Floating White Card with "Quick Menu" */}
      <div className="px-3 -mt-7 relative z-20">
        <div className="bg-white dark:bg-[#1A1114] rounded-[24px] pt-9 pb-5 px-3.5 shadow-lg shadow-rose-950/6 dark:shadow-black/50 border border-rose-100/80 dark:border-white/10 relative">
          
          {/* Protruding Brighter Crimson Folder Tab on Top-Left */}
          <div className="absolute -top-3 left-0 bg-[#C8102E] text-white px-4 py-2 rounded-tl-[24px] rounded-br-[22px] rounded-tr-xl shadow-md flex items-center gap-1.5 z-10">
            <Zap className="w-3.5 h-3.5 fill-white text-white" />
            <span className="text-xs font-extrabold tracking-tight">Quick Menu</span>
          </div>

          {/* Top-Right Role Label */}
          <div className="absolute top-3 right-5">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {currentUser.role === 'ADMIN' ? 'ADMINISTRATOR' : currentUser.role === 'TEACHER' ? 'FACULTY' : 'STUDENT'}
            </span>
          </div>

          {/* 4-column Pastel Squircle Grid */}
          <div className="grid grid-cols-4 gap-y-4 gap-x-2 mt-1">
            {visibleCategories.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.tab)}
                className="flex flex-col items-center text-center group cursor-pointer active:scale-95 transition-transform"
              >
                <div className="transition-transform duration-200 group-hover:scale-105">
                  {item.icon}
                </div>
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 mt-1.5 leading-tight tracking-tight line-clamp-2 max-w-[72px]">
                  {item.title}
                </span>
              </button>
            ))}
          </div>

          {/* Crimson Down/Up Chevron Button */}
          <div className="flex justify-center -mb-10 mt-4">
            <button
              onClick={() => setIsCategoryExpanded(prev => !prev)}
              aria-label={isCategoryExpanded ? "Collapse categories" : "Expand categories"}
              className="w-8 h-8 rounded-full bg-[#6B1D2F] hover:bg-[#A60D26] text-white flex items-center justify-center shadow-md shadow-rose-600/30 border-2 border-white dark:border-[#1A1114] cursor-pointer active:scale-90 transition-transform"
            >
              {isCategoryExpanded ? (
                <ChevronUp className="w-4 h-4 stroke-[3]" />
              ) : (
                <ChevronDown className="w-4 h-4 stroke-[3]" />
              )}
            </button>
          </div>

        </div>
      </div>

      {/* 3. Compact Alerts & Circulars Section */}
      <div className="mt-7 px-3.5">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <div className="flex items-center gap-2">
            <span className="w-1 h-4 bg-[#6B1D2F] rounded-full inline-block" />
            <h3 className="text-[15px] font-black text-slate-900 dark:text-white tracking-tight m-0">
              Alerts & Circulars
            </h3>
          </div>
          <button
            onClick={() => onNavigate('announcements')}
            className="text-xs font-bold text-[#6B1D2F] dark:text-rose-400 hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            <span>See All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* List of Alert Cards */}
        <div className="space-y-2.5">
          {alertsList.length === 0 && (
            <div className="bg-white dark:bg-[#1A1114] rounded-2xl p-3 text-xs text-slate-500 dark:text-slate-400 border border-rose-100/70 dark:border-white/10">
              No new circulars for your role right now.
            </div>
          )}
          {alertsList.map((alert) => (
            <div
              key={alert.id}
              onClick={() => onNavigate('announcements')}
              className="bg-white dark:bg-[#1A1114] rounded-2xl p-3.5 shadow-xs hover:shadow-md border border-rose-100/60 dark:border-white/10 flex items-center gap-3.5 transition-all duration-150 active:scale-98 cursor-pointer group"
            >
              {/* Pastel Category Tile */}
              <div className={`w-10 h-10 rounded-xl ${alert.tileColor} ${alert.badgeColor} flex items-center justify-center shrink-0`}>
                <alert.Icon className="w-4 h-4" />
              </div>

              {/* Title, date & author */}
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-extrabold text-slate-900 dark:text-white truncate group-hover:text-[#6B1D2F] dark:group-hover:text-rose-400 transition-colors">
                  {alert.title}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5 truncate">
                  <Calendar className="w-3 h-3 shrink-0" />
                  <span>{alert.date}</span>
                  <span>•</span>
                  <User className="w-3 h-3 shrink-0" />
                  <span className="truncate">{alert.author}</span>
                </div>
              </div>

              {/* Chevron icon */}
              <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </div>
          ))}
        </div>
      </div>

      {/* 4. Search Modal Dialog */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center p-4 pt-16 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#1A1114] rounded-2xl w-full max-w-sm p-4 shadow-2xl border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
              <span className="font-extrabold text-xs text-slate-800 dark:text-white">Quick Search</span>
              <button onClick={() => setShowSearchModal(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students, exams, circulars..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none text-slate-800 dark:text-white"
              />
            </div>
            <div className="space-y-1 pt-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Suggested Links</div>
              {categoryItems.slice(0, 4).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setShowSearchModal(false);
                    onNavigate(cat.tab);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-white/5 flex items-center justify-between cursor-pointer"
                >
                  <span>{cat.title}</span>
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Notification Center Modal */}
      {showNotificationModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center p-4 pt-16 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#1A1114] rounded-2xl w-full max-w-sm p-4 shadow-2xl border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-1.5 font-extrabold text-xs text-slate-800 dark:text-white">
                <Bell className="w-3.5 h-3.5 text-[#6B1D2F]" />
                <span>Urgent Circulars & Alerts</span>
              </div>
              <button onClick={() => setShowNotificationModal(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {announcements.map((ann) => (
                <div 
                  key={ann.id}
                  onClick={() => {
                    setShowNotificationModal(false);
                    onNavigate('announcements');
                  }}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 text-left cursor-pointer hover:border-rose-300"
                >
                  <div className="flex items-center justify-between text-[9px] text-slate-400 mb-0.5">
                    <span className="font-bold text-[#6B1D2F] dark:text-rose-400">{ann.category}</span>
                    <span>{ann.publishedDate}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-800 dark:text-white">{ann.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. Edit Faculty / Student Profile Modal */}
      <EditProfileModal 
        isOpen={showEditProfileModal} 
        onClose={() => setShowEditProfileModal(false)} 
      />

    </div>
  );
};
