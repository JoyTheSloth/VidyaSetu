import React, { useState } from 'react';
import { 
  Users, GraduationCap, CheckCircle2, TrendingUp, 
  ArrowUpRight, Plus, Search, Filter, AlertCircle, 
  IndianRupee, Calendar, BookOpen
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AdminDashboardProps {
  onNavigate?: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { school, students, teachers, homework, exams, announcements } = useApp();

  const totalStudents = students.length;
  const totalTeachers = teachers.length;
  const activeExams = exams.filter(e => e.status !== 'Completed').length;
  const avgAttendance = Math.round(
    students.reduce((acc, curr) => acc + curr.attendanceRate, 0) / (students.length || 1)
  );

  return (
    <div className="space-y-6">
      {/* Clean Open Welcome Header (Directly on Background) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-1 pt-1">
        <div>
          <div className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#6B1D2F]/10 text-[#6B1D2F] dark:bg-rose-950/50 dark:text-rose-300 mb-2">
            Academic Year: {school.academicYear}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white m-0">
            Welcome to <span className="italic font-serif font-semibold text-[#6B1D2F] dark:text-rose-400">{school.name}</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1 max-w-xl italic">
            Real-time management dashboard for student enrollments, faculty allocation, attendance tracking, and examination schedules.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-[#1A1114] px-5 py-3 rounded-2xl border border-rose-100 dark:border-[#2E1A20] shadow-2xs text-left">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#6B1D2F] dark:text-rose-400" />
              <span>Total Enrolled</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">{totalStudents} Students</div>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid - Pastel Cards Matching Desktop Reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students Card */}
        <div 
          onClick={() => onNavigate?.('students')}
          className="bg-[#FFF0F2] dark:bg-[#1A1114] p-5 rounded-2xl border border-rose-100 dark:border-white/10 shadow-xs flex items-center gap-4 transition-all hover:shadow-md cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#6B1D2F] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Total Students</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{totalStudents}</div>
            <span className="text-xs text-[#6B1D2F] dark:text-rose-400 font-semibold flex items-center gap-0.5 mt-0.5">
              View Directory →
            </span>
          </div>
        </div>

        {/* Faculty Staff Card */}
        <div 
          onClick={() => onNavigate?.('teachers')}
          className="bg-[#FFF9E6] dark:bg-[#1A1114] p-5 rounded-2xl border border-amber-100 dark:border-white/10 shadow-xs flex items-center gap-4 transition-all hover:shadow-md cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FDE68A] dark:bg-amber-950/60 text-[#B45309] dark:text-amber-400 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Faculty Staff</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{totalTeachers}</div>
            <span className="text-xs text-[#B45309] dark:text-amber-400 font-semibold flex items-center gap-0.5 mt-0.5">
              View Faculty →
            </span>
          </div>
        </div>

        {/* Attendance Card */}
        <div 
          onClick={() => onNavigate?.('attendance')}
          className="bg-[#FFF0F2] dark:bg-[#1A1114] p-5 rounded-2xl border border-rose-100 dark:border-white/10 shadow-xs flex items-center gap-4 transition-all hover:shadow-md cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#6B1D2F] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Average Attendance</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{avgAttendance}%</div>
            <span className="text-xs text-[#6B1D2F] dark:text-rose-400 font-semibold flex items-center gap-0.5 mt-0.5">
              Take Attendance →
            </span>
          </div>
        </div>

        {/* Active Exams Card */}
        <div 
          onClick={() => onNavigate?.('academics')}
          className="bg-[#FFF9E6] dark:bg-[#1A1114] p-5 rounded-2xl border border-amber-100 dark:border-white/10 shadow-xs flex items-center gap-4 transition-all hover:shadow-md cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FDE68A] dark:bg-amber-950/60 text-[#B45309] dark:text-amber-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Active Exams</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{activeExams}</div>
            <span className="text-xs text-[#B45309] dark:text-amber-400 font-semibold flex items-center gap-0.5 mt-0.5">
              View Schedules →
            </span>
          </div>
        </div>
      </div>

      {/* Main Content: Recent Enrollments & Live Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Roster Quick View */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1A1114] rounded-3xl border border-[#E3EAF0] dark:border-[#2E1A20] shadow-xs overflow-hidden transition-colors">
          <div className="p-4 sm:p-5 border-b border-[#E3EAF0] dark:border-[#2E1A20] flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[#6B1D2F] dark:text-white m-0">Recent Student Admissions</h3>
              <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">Showing active enrolled students in Vidyasetu</p>
            </div>
            <button
              onClick={() => onNavigate?.('students')}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-900/50 px-3 py-1.5 rounded-lg border border-teal-200 dark:border-teal-800 transition-colors cursor-pointer"
            >
              View All 30 Students →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#243447] dark:text-slate-200">
              <thead className="bg-[#F7F9FC] dark:bg-[#0E1A29] text-xs font-semibold text-[#687789] dark:text-slate-400 uppercase border-b border-[#E3EAF0] dark:border-[#2E1A20]">
                <tr>
                  <th className="px-5 py-3">Adm. No</th>
                  <th className="px-5 py-3">Student Name</th>
                  <th className="px-5 py-3">Class/Sec</th>
                  <th className="px-5 py-3">Attendance</th>
                  <th className="px-5 py-3">Fee Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAF0] dark:divide-[#2E1A20]">
                {students.slice(0, 5).map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-600 dark:text-slate-400">
                      {student.admissionNo}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#6B1D2F] dark:text-white">{student.name}</div>
                      <div className="text-[11px] text-[#687789] dark:text-slate-400">Roll #{student.rollNo} • Guardian: {student.guardianName}</div>
                    </td>
                    <td className="px-5 py-3.5 font-medium">
                      Class {student.class}-{student.section}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full ${student.attendanceRate > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                            style={{ width: `${student.attendanceRate}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold">{student.attendanceRate}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${
                        student.feeStatus === 'Paid' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50' 
                          : student.feeStatus === 'Partial'
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50'
                      }`}>
                        {student.feeStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notices & School Actions */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#1A1114] rounded-3xl border border-[#E3EAF0] dark:border-[#2E1A20] p-5 shadow-xs transition-colors">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base text-[#6B1D2F] dark:text-white m-0">Notice Board</h3>
              <button
                onClick={() => onNavigate?.('announcements')}
                className="text-xs font-semibold text-blue-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {announcements.slice(0, 3).map((ann) => (
                <div 
                  key={ann.id} 
                  onClick={() => onNavigate?.('announcements')}
                  className="p-3 rounded-lg border border-[#E3EAF0] dark:border-[#2E1A20] bg-[#F7F9FC] dark:bg-[#0E1A29] hover:border-blue-300 dark:hover:border-amber-400/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#687789] dark:text-slate-400 mb-1">
                    <span className="font-semibold text-teal-700 dark:text-teal-300 bg-teal-100/60 dark:bg-teal-900/40 px-1.5 py-0.5 rounded">
                      {ann.category}
                    </span>
                    <span>{ann.publishedDate}</span>
                  </div>
                  <div className="font-semibold text-sm text-[#6B1D2F] dark:text-white">{ann.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">{ann.content}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#6B1D2F] dark:bg-[#0F1E2E] text-white rounded-3xl p-5 shadow-xs border border-white/5">
            <h4 className="font-bold text-sm text-teal-300 uppercase tracking-wider mb-2">School Information</h4>
            <div className="text-xs space-y-1.5 text-slate-300">
              <p><strong className="text-white">Tenant:</strong> {school.name} ({school.code})</p>
              <p><strong className="text-white">Address:</strong> {school.address}</p>
              <p><strong className="text-white">Email:</strong> {school.contactEmail}</p>
              <p><strong className="text-white">Helpline:</strong> {school.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
