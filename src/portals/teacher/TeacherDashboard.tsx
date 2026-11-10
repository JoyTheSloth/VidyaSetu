import React, { useMemo } from 'react';
import {
  Users, CalendarDays, ClipboardList, BookMarked, Award, Clock,
  MessageSquare, Bell, CheckCircle2, ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TeacherDashboardProps {
  onNavigate?: (tab: string) => void;
}

interface QuickAction {
  tab: string;
  label: string;
  desc: string;
  icon: React.ReactNode;
  accent: string;
  hover: string;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onNavigate }) => {
  const {
    currentUser,
    timetable,
    homework,
    staffAttendance,
    leaveApplications,
    conversations,
    announcements,
    showToast,
  } = useApp();

  const teacherName = currentUser?.name ?? 'Teacher';

  // Current weekday name (e.g. "Monday") used for timetable filtering.
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const assignedSlots = useMemo(
    () => (timetable ?? []).filter(s => s?.teacherName === teacherName),
    [timetable, teacherName]
  );

  const assignedClasses = useMemo(() => {
    const set = new Set<string>();
    assignedSlots.forEach(s => {
      const label = `${s?.class ?? ''}-${s?.section ?? ''}`;
      if (label.replace(/-/g, '')) set.add(label);
    });
    return Array.from(set);
  }, [assignedSlots]);

  const todayPeriods = useMemo(
    () =>
      assignedSlots
        .filter(s => s?.day === today)
        .sort((a, b) => (a?.period ?? 0) - (b?.period ?? 0)),
    [assignedSlots, today]
  );

  const activeAssignments = useMemo(
    () => (homework ?? []).filter(h => h?.assignedBy === teacherName && h?.status === 'Assigned').length,
    [homework, teacherName]
  );

  const attendanceStat = useMemo(() => {
    const mine = (staffAttendance ?? []).filter(r => r?.staffName === teacherName || r?.staffId === currentUser?.id);
    const total = mine.length;
    const present = mine.filter(r => r?.status === 'Present').length;
    const rate = total ? Math.round((present / total) * 100) : null;
    return { total, present, rate };
  }, [staffAttendance, teacherName, currentUser?.id]);

  const myLeaves = useMemo(
    () => (leaveApplications ?? []).filter(l => l?.staffId === currentUser?.id || l?.staffName === teacherName),
    [leaveApplications, currentUser?.id, teacherName]
  );
  const pendingLeaves = myLeaves.filter(l => l?.status === 'Pending').length;

  const unreadMessages = useMemo(() => {
    const mine = (conversations ?? []).filter(c => (c?.participantIds ?? []).includes(currentUser?.id ?? ''));
    return mine.reduce((acc, c) => acc + (c?.messages ?? []).filter(m => m && !m.read && m.senderId !== currentUser?.id).length, 0);
  }, [conversations, currentUser?.id]);

  const recentAnnouncements = useMemo(
    () => (announcements ?? []).slice(0, 3),
    [announcements]
  );

  const subjects: string[] = currentUser?.details?.subjects ?? [];
  const classId = currentUser?.details?.classId ?? '';

  const quickActions: QuickAction[] = [
    { tab: 'teacher_attendance', label: 'Mark Attendance', desc: 'Record today\'s class attendance', icon: <CheckCircle2 className="w-5 h-5" />, accent: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400', hover: 'hover:border-emerald-400' },
    { tab: 'teacher_homework', label: 'Assignments', desc: 'Create & track homework', icon: <ClipboardList className="w-5 h-5" />, accent: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400', hover: 'hover:border-blue-400' },
    { tab: 'teacher_materials', label: 'Study Notes', desc: 'Upload learning material', icon: <BookMarked className="w-5 h-5" />, accent: 'bg-teal-50 dark:bg-teal-950/40 text-[#159D96] dark:text-teal-400', hover: 'hover:border-[#159D96]' },
    { tab: 'teacher_marks', label: 'Examinations', desc: 'Enter & publish marks', icon: <Award className="w-5 h-5" />, accent: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400', hover: 'hover:border-amber-400' },
    { tab: 'teacher_schedule', label: 'Timetable', desc: 'View weekly schedule', icon: <CalendarDays className="w-5 h-5" />, accent: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400', hover: 'hover:border-indigo-400' },
    { tab: 'teacher_leave', label: 'My Leave', desc: 'Apply & track leave', icon: <Clock className="w-5 h-5" />, accent: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400', hover: 'hover:border-rose-400' },
    { tab: 'chat', label: 'Messages', desc: unreadMessages ? `${unreadMessages} unread` : 'Chats with students', icon: <MessageSquare className="w-5 h-5" />, accent: 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400', hover: 'hover:border-cyan-400' },
    { tab: 'announcements', label: 'Notices', desc: 'School announcements', icon: <Bell className="w-5 h-5" />, accent: 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400', hover: 'hover:border-orange-400' },
  ];

  const statCards = [
    { label: 'Assigned Classes', value: assignedClasses.length, sub: assignedClasses.join(', ') || 'No classes yet', icon: <Users className="w-6 h-6" />, grad: 'from-[#2563EB] to-[#1D4ED8] shadow-blue-500/25' },
    { label: "Today's Periods", value: todayPeriods.length, sub: `${today} · ${classId || 'General'}`, icon: <CalendarDays className="w-6 h-6" />, grad: 'from-[#159D96] to-[#0F7A73] shadow-teal-500/25' },
    { label: 'Active Assignments', value: activeAssignments, sub: 'Homework to review', icon: <ClipboardList className="w-6 h-6" />, grad: 'from-[#D97706] to-[#B45309] shadow-amber-700/25' },
    { label: 'My Attendance', value: attendanceStat.rate === null ? '—' : `${attendanceStat.rate}%`, sub: attendanceStat.total ? `${attendanceStat.present}/${attendanceStat.total} present` : 'No records yet', icon: <CheckCircle2 className="w-6 h-6" />, grad: 'from-[#059669] to-[#047857] shadow-emerald-700/25' },
    { label: 'Leave Requests', value: pendingLeaves, sub: pendingLeaves ? 'Pending approval' : 'Nothing pending', icon: <Clock className="w-6 h-6" />, grad: 'from-[#E11D48] to-[#BE123C] shadow-rose-700/25' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Hero Band */}
      <div className="bg-gradient-to-r from-[#159D96] via-[#11847e] to-[#0f7a73] dark:from-[#0f6b66] dark:via-[#11847e] dark:to-[#0d5a56] rounded-xl p-5 sm:p-6 text-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-white/10">
        <div>
          <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20 mb-2">
            Faculty Portal
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white m-0">
            Welcome back, {teacherName}
          </h2>
          <p className="text-white/85 text-xs sm:text-sm mt-1 max-w-xl">
            {classId ? <>Class teacher of <span className="font-semibold">{classId}</span></> : 'Your teaching overview'}
            {subjects.length > 0 && <>{classId ? ' · ' : ''}Subjects: {subjects.join(', ')}</>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white/10 dark:bg-black/20 backdrop-blur-xs px-4 py-2.5 rounded-lg border border-white/10 text-center">
            <div className="text-xs text-white/80">Today</div>
            <div className="text-lg sm:text-xl font-bold text-white">{today}</div>
          </div>
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`bg-gradient-to-br ${card.grad} rounded-xl p-5 shadow-md flex items-start justify-between transition-all hover:scale-[1.02] hover:shadow-lg`}
          >
            <div>
              <span className="text-xs font-semibold text-white/75 uppercase tracking-wider">{card.label}</span>
              <div className="text-2xl font-bold text-white mt-1">{card.value}</div>
              <span className="text-[11px] text-white/75 mt-1 block">{card.sub}</span>
            </div>
            <div className="w-11 h-11 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-[#17324D] dark:text-slate-100 m-0">Quick Actions</h3>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">Jump to any module as its own page</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((a) => (
            <button
              key={a.tab}
              type="button"
              onClick={() => {
                if (onNavigate) onNavigate(a.tab);
                else showToast(`${a.label} is not available yet`, 'info');
              }}
              className={`text-left bg-white dark:bg-[#0E1A29] rounded-lg border border-[#E3EAF0] dark:border-white/10 p-4 flex items-center gap-3 transition-all hover:scale-[1.02] hover:shadow-md ${a.hover} cursor-pointer`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${a.accent}`}>{a.icon}</div>
              <div className="min-w-0">
                <div className="font-semibold text-sm text-[#17324D] dark:text-slate-100 truncate">{a.label}</div>
                <div className="text-[11px] text-[#687789] dark:text-slate-400 truncate">{a.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Two-column: Today's Schedule + Notices/Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-[#17324D] dark:text-slate-100 m-0">Today's Schedule</h3>
              <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">{today}{todayPeriods.length ? ` · ${todayPeriods.length} periods` : ''}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('teacher_schedule')}
              className="text-xs font-semibold text-[#159D96] dark:text-teal-400 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Full Timetable <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {todayPeriods.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#687789] dark:text-slate-400">
              No periods scheduled for {today}. Enjoy the break!
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayPeriods.map((p) => (
                <div
                  key={p?.id ?? `${p?.period}-${p?.subject}`}
                  className="flex items-center gap-4 p-3 rounded-lg border border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0E1A29] transition-colors"
                >
                  <div className="w-11 h-11 shrink-0 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-[#159D96] dark:text-teal-400 flex flex-col items-center justify-center">
                    <span className="text-[10px] leading-none text-[#687789] dark:text-slate-400">P</span>
                    <span className="text-sm font-bold leading-none">{p?.period}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-[#17324D] dark:text-slate-100 truncate">{p?.subject}</div>
                    <div className="text-[11px] text-[#687789] dark:text-slate-400 truncate">
                      Class {p?.class}-{p?.section} · {p?.room}
                    </div>
                  </div>
                  <div className="text-xs text-[#687789] dark:text-slate-400 shrink-0 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {p?.startTime} – {p?.endTime}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notices & Messages */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base text-[#17324D] dark:text-slate-100 m-0">Unread Messages</h3>
              <button
                type="button"
                onClick={() => onNavigate?.('chat')}
                className="text-xs font-semibold text-[#159D96] dark:text-teal-400 hover:underline cursor-pointer"
              >
                Open Chat →
              </button>
            </div>
            {unreadMessages === 0 ? (
              <p className="text-xs text-[#687789] dark:text-slate-400 py-2">You're all caught up. No unread messages.</p>
            ) : (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200/60 dark:border-white/10">
                <MessageSquare className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <div className="text-sm text-[#17324D] dark:text-slate-100">
                  <span className="font-bold">{unreadMessages}</span> unread {unreadMessages === 1 ? 'message' : 'messages'} waiting
                </div>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base text-[#17324D] dark:text-slate-100 m-0">Recent Notices</h3>
              <button
                type="button"
                onClick={() => onNavigate?.('announcements')}
                className="text-xs font-semibold text-[#159D96] dark:text-teal-400 hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
            {recentAnnouncements.length === 0 ? (
              <p className="text-xs text-[#687789] dark:text-slate-400 py-2">No announcements yet.</p>
            ) : (
              <div className="space-y-3">
                {recentAnnouncements.map((ann) => (
                  <div
                    key={ann?.id}
                    onClick={() => onNavigate?.('announcements')}
                    className="p-3 rounded-lg border border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0E1A29] hover:border-[#159D96]/50 dark:hover:border-teal-400/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-[#687789] dark:text-slate-400 mb-1">
                      <span className="font-semibold text-[#159D96] dark:text-teal-300 bg-teal-100/60 dark:bg-teal-900/40 px-1.5 py-0.5 rounded">
                        {ann?.category}
                      </span>
                      <span>{ann?.publishedDate}</span>
                    </div>
                    <div className="font-semibold text-sm text-[#17324D] dark:text-slate-100 line-clamp-1">{ann?.title}</div>
                    <p className="text-xs text-[#687789] dark:text-slate-300 mt-1 line-clamp-2">{ann?.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
