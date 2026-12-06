import React, { useState } from 'react';
import { 
  Bell, CheckCircle2, BookOpen, Calendar, Award, 
  ArrowRight, ChevronRight, CreditCard, Download, 
  FileText, Check, X, Printer, AlertCircle, 
  ShieldCheck, Copy, CheckCheck, Zap,
  CalendarCheck, ClipboardList, CalendarDays, Megaphone, MessageSquare, Wifi, Bus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ExamResult } from '../../types';
import { printReport, downloadCSV } from '../../utils/download';
import { MonthlyAttendanceCalendar } from '../../components/MonthlyAttendanceCalendar';
import { FeeInstallmentModal } from '../../components/FeeInstallmentModal';
import { VanTrackingModal } from '../../components/VanTrackingModal';
import { StudentFeeTable } from '../../components/StudentFeeTable';

interface StudentDashboardProps {
  initialSection?: 'all' | 'attendance' | 'homework' | 'results' | 'student_results' | 'fees' | 'schedule';
  onNavigate?: (tab: string) => void;
  view?: 'summary' | 'homework' | 'attendance' | 'results' | 'fees';
}

// Approximate CBSE grading scale, used for the aggregate grade of a marksheet.
const gradeFromPercent = (pct: number): string => {
  if (pct >= 91) return 'A1';
  if (pct >= 81) return 'A2';
  if (pct >= 71) return 'B1';
  if (pct >= 61) return 'B2';
  if (pct >= 51) return 'C1';
  if (pct >= 41) return 'C2';
  if (pct >= 33) return 'D';
  return 'E';
};

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ initialSection, onNavigate, view }) => {
  const { school, homework, announcements, exams, results, students, attendance, currentUser, showToast, studyNotes, timetable } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [submittedHw, setSubmittedHw] = useState<Record<string, boolean>>({});

  // ---- Report Card: published results belonging to the logged-in student ----
  // Seeded results are keyed by the student record id, so match on the user id
  // first and fall back to the student name to stay correct for real data.
  const isOwnResult = (r: ExamResult) =>
    r.studentId === currentUser.id || (!!currentUser.name && r.studentName === currentUser.name);

  const reportCardExams = exams
    .filter(e => e.status === 'Published' &&
      results.some(r => r.examId === e.id && r.isPublished && isOwnResult(r)))
    .sort((a, b) =>
      String(b.endDate || b.startDate || '').localeCompare(String(a.endDate || a.startDate || '')));
  
  // Modals & Interactive States
  const [showReportCardModal, setShowReportCardModal] = useState<boolean>(false);
  const [selectedExamId, setSelectedExamId] = useState<string>(reportCardExams[0]?.id ?? '');
  const [showFeeReceiptModal, setShowFeeReceiptModal] = useState<boolean>(false);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [showInstallmentModal, setShowInstallmentModal] = useState<boolean>(false);
  const [showVanModal, setShowVanModal] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [isPaymentProcessing, setIsPaymentProcessing] = useState<boolean>(false);
  const [isFeePaidSuccess, setIsFeePaidSuccess] = useState<boolean>(false);
  const [upiCopied, setUpiCopied] = useState<boolean>(false);

  // ---- Report Card derived data (default = most recent published exam) ----
  const activeExamId = selectedExamId || reportCardExams[0]?.id || '';
  const activeExam = reportCardExams.find(e => e.id === activeExamId) ?? null;

  const reportMarks = results
    .filter(r => r.examId === activeExamId && r.isPublished && isOwnResult(r))
    .map(r => ({
      subject: r.subject,
      total: r.marksObtained,
      max: r.maxMarks,
      grade: r.grade,
      percent: r.maxMarks > 0 ? (r.marksObtained / r.maxMarks) * 100 : 0
    }))
    .sort((a, b) => a.subject.localeCompare(b.subject));

  const reportObtained = reportMarks.reduce((sum, m) => sum + m.total, 0);
  const reportMax = reportMarks.reduce((sum, m) => sum + m.max, 0);
  const reportPercent = reportMax > 0 ? (reportObtained / reportMax) * 100 : 0;
  const reportGrade = reportMarks.length > 0 ? gradeFromPercent(reportPercent) : '—';
  const reportExamLabel = activeExam
    ? `${activeExam.name} (${activeExam.term})`
    : 'No published examination';

  React.useEffect(() => {
    if (initialSection === 'results' || initialSection === 'student_results') setShowReportCardModal(true);
    else if (initialSection === 'fees') {
      const el = document.getElementById('student-fees-analytics');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else setShowFeeReceiptModal(true);
    }
    else if (initialSection === 'attendance') {
      const el = document.getElementById('student-attendance-analytics');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    else if (initialSection) setActiveCategory(initialSection);
  }, [initialSection]);

  const studentInfo = (() => {
    // Resolve the logged-in student's record (match on user id, then name, then admission no)
    const rec =
      students.find(s => s.id === currentUser.details?.admissionNo) ||
      students.find(s => s.admissionNo === currentUser.details?.admissionNo) ||
      students.find(s => s.name === currentUser.name) ||
      students.find(s => `${s.class}-${s.section}` === `${currentUser.details?.classId}-${currentUser.details?.section}`);
    const cls = rec ? `Class ${rec.class} - ${rec.section}` : `Class ${currentUser.details?.classId ?? '—'} - ${currentUser.details?.section ?? ''}`.trim();
    const presentDays = rec ? attendance.filter(a => a.studentId === rec.id && a.status === 'Present').length : 0;
    const totalDays = rec ? attendance.filter(a => a.studentId === rec.id).length : 0;
    const attPct = rec && totalDays ? Math.round((presentDays / totalDays) * 100) : (rec?.attendanceRate ?? 0);
    return {
      name: rec?.name || currentUser.name || 'Student',
      admissionNo: rec?.admissionNo || currentUser.details?.admissionNo || '—',
      class: cls,
      classKey: rec
        ? `${rec.class}-${rec.section}`
        : `${currentUser.details?.classId ?? ''}-${currentUser.details?.section ?? ''}`,
      rollNo: rec?.rollNo ?? currentUser.details?.rollNo ?? 0,
      dob: '12-Aug-2008',
      guardian: rec?.guardianName || 'Guardian',
      schoolName: school.name || 'Bhaktivedanta Institute Mission Hr. Sec. School',
      session: school.academicYear || '2026–2027',
      attendancePercent: attPct,
      presentDays: presentDays || 22,
      totalDays: totalDays || 24,
      feesTotal: rec?.totalFee || 36500,
      feesPaid: isFeePaidSuccess ? (rec?.totalFee || 36500) : (rec?.paidFee ?? 24500),
      feesDue: isFeePaidSuccess ? 0 : Math.max(0, (rec?.totalFee || 36500) - (rec?.paidFee ?? 24500)),
    };
  })();

  // ---- Attendance analytics: ring geometry and CBSE threshold all derive from one figure ----
  const CBSE_CUTOFF = 75;
  const RING_CIRCUMFERENCE = 301.6;
  const attPct = studentInfo.attendancePercent;
  const presentArc = (RING_CIRCUMFERENCE * attPct) / 100;
  const absentArc = RING_CIRCUMFERENCE - presentArc;
  const attMargin = attPct - CBSE_CUTOFF;
  const meetsCbse = attPct >= CBSE_CUTOFF;

  // ---- Quick-access tiles: every figure is derived from live portal data ----
  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
  const todaysPeriods = timetable.filter(
    (t) => t.day === todayName && `${t.class}-${t.section}` === studentInfo.classKey
  ).length;
  const pendingAssignments = homework.filter(
    (h) => `${h.class}-${h.section}` === studentInfo.classKey && h.status === 'Assigned'
  ).length;
  const circularsForStudents = announcements.filter(
    (a) => a.audience === 'All' || a.audience === 'Students'
  ).length;

  const categories = [
    {
      id: 'attendance',
      title: 'Attendance',
      stat: `${studentInfo.attendancePercent}% Present`,
      icon: <CalendarCheck className="w-5 h-5" />,
      grad: 'from-emerald-600 to-emerald-700 shadow-emerald-700/25',
      action: () => {
        const el = document.getElementById('student-attendance-analytics');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    {
      id: 'assignments',
      title: 'Assignments',
      stat: pendingAssignments ? `${pendingAssignments} Pending` : 'Nothing Pending',
      icon: <ClipboardList className="w-5 h-5" />,
      grad: 'from-blue-600 to-blue-700 shadow-rose-700/25',
      action: () => {
        if (onNavigate) onNavigate('student_homework');
      }
    },
    {
      id: 'materials',
      title: 'Resources',
      stat: `${studyNotes.length} Study PDFs`,
      icon: <BookOpen className="w-5 h-5" />,
      grad: 'from-indigo-600 to-indigo-700 shadow-indigo-700/25',
      action: () => {
        if (onNavigate) onNavigate('materials');
      }
    },
    {
      id: 'student_id',
      title: 'Student ID',
      stat: `Adm: ${studentInfo.admissionNo}`,
      icon: <ShieldCheck className="w-5 h-5" />,
      grad: 'from-rose-600 to-rose-700 shadow-rose-700/25',
      action: () => setShowReportCardModal(true)
    },
    {
      id: 'notices',
      title: 'Notices',
      stat: `${circularsForStudents} Posted`,
      icon: <Megaphone className="w-5 h-5" />,
      grad: 'from-orange-600 to-orange-700 shadow-orange-700/25',
      action: () => {
        if (onNavigate) onNavigate('announcements');
      }
    },
  ];

  // ---- Report Card export: printable marksheet + CSV ----
  const marksheetHtml = () => `
    <h1 class="brand">${studentInfo.schoolName}</h1>
    <div class="sub">CBSE Affiliation No: 2430092 &bull; Official Progress Report Card</div>
    <div class="sub"><strong>${reportExamLabel}</strong> &bull; Session ${activeExam?.academicYear || studentInfo.session}</div>
    <table>
      <tr><th>Student Name</th><td>${studentInfo.name}</td><th>Admission No.</th><td>${studentInfo.admissionNo}</td></tr>
      <tr><th>Class &amp; Section</th><td>${studentInfo.class}</td><th>Roll Number</th><td>#${studentInfo.rollNo}</td></tr>
    </table>
    <table>
      <thead><tr><th>#</th><th>Subject</th><th>Max Marks</th><th>Marks Obtained</th><th>Score</th><th>Grade</th></tr></thead>
      <tbody>
        ${reportMarks.map((m, i) => `<tr><td>${i + 1}</td><td>${m.subject}</td><td>${m.max}</td><td>${m.total}</td><td>${m.percent.toFixed(1)}%</td><td>${m.grade}</td></tr>`).join('')}
        <tr><td colspan="2"><strong>Total / Aggregate</strong></td><td><strong>${reportMax}</strong></td><td><strong>${reportObtained}</strong></td><td><strong>${reportPercent.toFixed(1)}%</strong></td><td><strong>${reportGrade}</strong></td></tr>
      </tbody>
    </table>
    <p class="sub">Generated by the Vidyasetu Student Portal &bull; ${new Date().toLocaleString()}</p>`;

  const handlePrintMarksheet = () => {
    if (reportMarks.length === 0) {
      showToast('No published report card is available yet.', 'error');
      return;
    }
    printReport(`${studentInfo.schoolName} — Marksheet`, marksheetHtml());
    showToast('Report card downloaded', 'success');
  };

  const handleDownloadMarksheetCsv = () => {
    if (reportMarks.length === 0) {
      showToast('No published report card is available yet.', 'error');
      return;
    }
    downloadCSV(`marksheet-${activeExamId || 'report'}.csv`, [
      ['Student', studentInfo.name],
      ['Class', studentInfo.class],
      ['Examination', reportExamLabel],
      [],
      ['Subject', 'Max Marks', 'Marks Obtained', 'Score %', 'Grade'],
      ...reportMarks.map(m => [m.subject, m.max, m.total, `${m.percent.toFixed(1)}%`, m.grade]),
      ['Total / Aggregate', reportMax, reportObtained, `${reportPercent.toFixed(1)}%`, reportGrade]
    ]);
    showToast('Report card downloaded', 'success');
  };

  const handleDownloadOfficialMarksheet = () => {
    setShowReportCardModal(true);
    handlePrintMarksheet();
  };

  const classSchedule = [
    { period: 1, time: '08:00 AM - 08:45 AM', subject: 'Physics', teacher: 'Mr. R. Singh', room: 'Room 203', status: 'Completed' },
    { period: 2, time: '08:45 AM - 09:30 AM', subject: 'Chemistry', teacher: 'Ms. P. Verma', room: 'Science Lab', status: 'Completed' },
    { isBreak: true, time: '09:30 AM - 09:45 AM', label: 'Morning Recess & Refreshment' },
    { period: 3, time: '09:45 AM - 10:30 AM', subject: 'Mathematics', teacher: 'Mr. A. Kumar', room: 'Room 202', status: 'Live Now' },
    { period: 4, time: '10:30 AM - 11:15 AM', subject: 'English Core', teacher: 'Ms. S. Nair', room: 'Room 105', status: 'Upcoming' },
    { period: 5, time: '11:15 AM - 12:00 PM', subject: 'Computer Science', teacher: 'Mr. V. Sharma', room: 'Lab 1', status: 'Upcoming' },
    { isBreak: true, time: '12:00 PM - 12:30 PM', label: 'Midday Lunch Break' },
    { period: 6, time: '12:30 PM - 01:15 PM', subject: 'Biology & Practicals', teacher: 'Dr. M. Sen', room: 'Bio Lab', status: 'Upcoming' },
    { period: 7, time: '01:15 PM - 02:00 PM', subject: 'Physical Education', teacher: 'Coach R. Das', room: 'Sports Ground', status: 'Upcoming' },
  ];

  const [submittingHwId, setSubmittingHwId] = useState<string | null>(null);
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [submissionNote, setSubmissionNote] = useState<string>('');

  const handleToggleSubmit = (id: string) => {
    if (submittedHw[id]) {
      setSubmittedHw((prev: Record<string, boolean>) => ({ ...prev, [id]: false }));
      return;
    }
    setSubmittingHwId(id);
    setSubmissionFile(null);
    setSubmissionNote('');
  };

  const handleConfirmHomeworkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingHwId) return;
    setSubmittedHw((prev: Record<string, boolean>) => ({ ...prev, [submittingHwId]: true }));
    showToast(
      submissionFile
        ? `Submitted "${submissionFile.name}" successfully!`
        : 'Assignment submitted successfully!',
      'success'
    );
    setSubmittingHwId(null);
  };

  // ============================================================
  // Reusable section JSX. Each block is used by BOTH the combined
  // dashboard (view === undefined) and its standalone page, so we
  // never duplicate the data-driven markup.
  // ============================================================

  // Attendance analytics section (id kept for the existing scroll behaviour)
  const attendanceSection = (
    <div 
      id="student-attendance-analytics" 
      className="space-y-4 scroll-mt-20 pt-2"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-rose-200/60 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#6B1D2F] flex items-center justify-center text-white shadow-xs">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base sm:text-lg text-[#6B1D2F] dark:text-white m-0">
                Attendance Intelligence & Biometric Log
              </h3>
              <span className={`hidden xs:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                meetsCbse
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40'
                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${meetsCbse ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {meetsCbse ? `CBSE Compliant (≥${CBSE_CUTOFF}%)` : `Below ${CBSE_CUTOFF}% CBSE Cutoff`}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              RFID Smart Gate ID #8841-B • October 2026 Academic Term
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 text-amber-700 dark:text-amber-400 text-xs font-bold shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{studentInfo.presentDays} Days Present</span>
          </div>
          <button 
            onClick={() => showToast('Attendance report exported as CSV', 'success')}
            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors"
            title="Export Log"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Analytics Grid: Donut Radial Gauge + Weekly Interactive Bar Chart + Safety Buffer */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Radial SVG Donut Gauge (4 cols) */}
        <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col items-center justify-center p-6 rounded-3xl bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] shadow-xs gap-5">
          {/* SVG Donut */}
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              {/* Background Track */}
              <circle
                cx="60"
                cy="60"
                r="48"
                className="stroke-rose-100 dark:stroke-white/10"
                strokeWidth="10"
                fill="transparent"
              />
              {/* Absent segment */}
              {absentArc > 1 && (
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  stroke="#F43F5E"
                  strokeWidth="10"
                  strokeDasharray={`${absentArc} ${presentArc}`}
                  strokeDashoffset={-presentArc}
                  strokeLinecap="round"
                  fill="transparent"
                  className="opacity-40"
                />
              )}
              {/* Attendance ring */}
              <circle
                cx="60"
                cy="60"
                r="48"
                stroke="#6B1D2F"
                strokeWidth="11"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE - presentArc}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            {/* Center Donut Info */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-[#6B1D2F] dark:text-white tracking-tight">
                {studentInfo.attendancePercent}%
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Present
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                Top 5% in Class
              </span>
            </div>
          </div>

          {/* Quick Status Legend */}
          <div className="grid grid-cols-3 gap-2 w-full text-center">
            <div className="p-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200/60 dark:border-white/5 shadow-2xs">
              <div className="text-[10px] text-slate-400 font-semibold">Present</div>
              <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">22 Days</div>
            </div>
            <div className="p-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200/60 dark:border-white/5 shadow-2xs">
              <div className="text-[10px] text-slate-400 font-semibold">Absent</div>
              <div className="text-sm font-extrabold text-rose-500">1 Day</div>
            </div>
            <div className="p-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200/60 dark:border-white/5 shadow-2xs">
              <div className="text-[10px] text-slate-400 font-semibold">Leave</div>
              <div className="text-sm font-extrabold text-amber-500">1 Day</div>
            </div>
          </div>
        </div>

        {/* Weekly Interactive Bar Graph & CBSE Threshold (7 cols) */}
        <div className="md:col-span-7 bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-5">
          
          {/* Header of Chart */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Current Week Biometric Check-ins
              </div>
              <div className="text-[11px] text-slate-400">
                Swipe card scanned daily at 07:48 AM average
              </div>
            </div>
            <span className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-800/40">
              Week 4 (Oct 16 - 21)
            </span>
          </div>

          {/* Daily Bar Columns */}
          <div className="grid grid-cols-6 gap-2 sm:gap-3 pt-3">
            {[
              { day: 'Mon', date: 'Oct 16', status: 'present', time: '07:44 AM', height: 'h-24' },
              { day: 'Tue', date: 'Oct 17', status: 'present', time: '07:51 AM', height: 'h-24' },
              { day: 'Wed', date: 'Oct 18', status: 'present', time: '07:42 AM', height: 'h-24' },
              { day: 'Thu', date: 'Oct 19', status: 'leave', time: 'Sanctioned', height: 'h-14' },
              { day: 'Fri', date: 'Oct 20', status: 'present', time: '07:49 AM', height: 'h-24' },
              { day: 'Sat', date: 'Oct 21', status: 'present', time: '07:46 AM', height: 'h-24' },
            ].map((item, idx) => (
              <div 
                key={idx} 
                className="flex flex-col items-center group cursor-pointer"
                title={`${item.day} (${item.date}): ${item.status === 'present' ? `Present at ${item.time}` : item.time}`}
              >
                {/* Tooltip / Status indicator */}
                <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity mb-1 font-bold">
                  {item.day}
                </span>

                {/* Bar Background Track */}
                <div className="w-full h-24 bg-slate-100 dark:bg-white/5 rounded-xl flex items-end p-1 transition-all group-hover:bg-slate-200/60 dark:group-hover:bg-white/10">
                  <div 
                    className={`w-full ${item.height} rounded-lg transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                      item.status === 'present'
                        ? 'bg-[#6B1D2F] group-hover:scale-y-105'
                        : 'bg-[#6B1D2F]'
                    }`}
                  >
                    <span className="transform -rotate-90 sm:rotate-0">
                      {item.status === 'present' ? 'P' : 'L'}
                    </span>
                  </div>
                </div>

                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1.5">
                  {item.day}
                </span>
                <span className="text-[9px] text-slate-400">
                  {item.date.split(' ')[1]}
                </span>
              </div>
            ))}
          </div>

          {/* CBSE Compliance Buffer Bar */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0B1A2C] border border-slate-100 dark:border-white/5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600 dark:text-slate-300">
                CBSE Examination Eligibility Threshold
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                {attPct}% / {CBSE_CUTOFF}% required ({attMargin >= 0 ? '+' : ''}
                {attMargin}% margin)
              </span>
            </div>

            <div className="relative w-full h-2.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  meetsCbse
                    ? 'bg-[#6B1D2F]'
                    : 'bg-[#6B1D2F]'
                }`}
                style={{ width: `${attPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>0%</span>
              <span className="text-amber-500 font-bold">▲ {CBSE_CUTOFF}% CBSE Board Exam Cutoff</span>
              <span className={meetsCbse ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
                {attPct}% Current
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );

  // Homework & assignments card
  const homeworkSection = (
    <div className="bg-white/90 dark:bg-[#1A1114]/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-[#2E1A20] shadow-sm transition-all duration-200 hover:shadow-md">
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-white/10">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600 dark:text-amber-400" />
          <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">
            Assigned Homework & Submissions
          </h3>
        </div>
        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/50">
          {homework.length} Active Tasks
        </span>
      </div>

      <div className="space-y-3">
        {homework.map((hw) => {
          const isDone = submittedHw[hw.id];
          return (
            <div 
              key={hw.id} 
              className="p-4 rounded-2xl bg-slate-50/70 dark:bg-[#0B1A2C]/60 border border-slate-200/80 dark:border-[#2E1A20] hover:border-blue-400/80 dark:hover:border-amber-400/60 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 uppercase tracking-wider">
                    {hw.subject}
                  </span>
                  <span className="text-xs font-mono text-rose-600 dark:text-rose-400 font-bold">
                    Due: {hw.dueDate}
                  </span>
                </div>
                <div className="font-bold text-sm text-[#6B1D2F] dark:text-white group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">
                  {hw.title}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {hw.description}
                </p>
              </div>

              <button
                onClick={() => handleToggleSubmit(hw.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 shrink-0 cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 shadow-xs ${
                  isDone
                    ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                    : 'bg-[#6B1D2F] dark:bg-amber-500 text-white dark:text-slate-950 hover:opacity-90'
                }`}
              >
                {isDone ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Submitted</span>
                  </>
                ) : (
                  <>
                    <span>Submit Work</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Published report card summary card (used inside the combined dashboard)
  const reportCardSection = (
    <div className="bg-white/90 dark:bg-[#1A1114]/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-[#2E1A20] shadow-sm transition-all duration-200 hover:shadow-md">
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-white/10">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-purple-600" />
          <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">
            Published Report Card
          </h3>
        </div>
        <button
          onClick={() => setShowReportCardModal(true)}
          className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>Full Card</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Term selector: every published exam this student has results for */}
      <div className="flex items-center gap-2 mb-3.5">
        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <label htmlFor="report-term-select" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider shrink-0">
          Term
        </label>
        {reportCardExams.length > 0 ? (
          <select
            id="report-term-select"
            value={activeExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-bold bg-slate-50 dark:bg-[#0B1A2C] border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-400 cursor-pointer"
          >
            {reportCardExams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.term})
              </option>
            ))}
          </select>
        ) : (
          <span className="text-xs text-slate-400">No published exams yet</span>
        )}
      </div>

      {reportMarks.length > 0 ? (
        <div className="space-y-2">
          {reportMarks.map((sub, idx) => (
            <div key={`${sub.subject}-${idx}`} className="p-3 rounded-xl border border-slate-100 dark:border-white/5 bg-slate-50/60 dark:bg-[#0B1A2C]/60 flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-[#6B1D2F] dark:text-white">{sub.subject}</div>
                <div className="text-[10px] text-slate-400">{sub.percent.toFixed(1)}% of {sub.max} marks</div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">{sub.total}/{sub.max}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                  {sub.grade}
                </span>
              </div>
            </div>
          ))}

          <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 flex items-center justify-between">
            <span className="text-[11px] font-black text-purple-800 dark:text-purple-300 uppercase tracking-wider">
              Total &amp; Aggregate
            </span>
            <span className="text-xs font-black text-purple-800 dark:text-purple-300 font-mono">
              {reportObtained}/{reportMax} • {reportPercent.toFixed(1)}% • {reportGrade}
            </span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-400 py-4 text-center">
          No published marks are available for {reportExamLabel} yet.
        </p>
      )}

      <div className="flex gap-2 mt-4">
        <button
          onClick={handleDownloadOfficialMarksheet}
          className="flex-1 py-2.5 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-bold text-xs rounded-xl border border-purple-200 dark:border-purple-800/40 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Official CBSE Marksheet</span>
        </button>
        <button
          onClick={handleDownloadMarksheetCsv}
          className="px-3 py-2.5 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          title="Export marks as CSV"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
      </div>
    </div>
  );

  // Fees analytics section (id kept for the existing scroll behaviour)
  const feesSection = (
    <div 
      id="student-fees-analytics" 
      className="bg-white/90 dark:bg-[#1A1114]/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-[#2E1A20] shadow-sm hover:shadow-md transition-all duration-200 scroll-mt-20"
    >
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-white/10">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-600" />
          <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">
            Fee Statement & Digital Pass
          </h3>
        </div>
        <button
          onClick={() => setShowFeeReceiptModal(true)}
          className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>Receipt</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Neo-Banking Holographic Metallic Fee Card */}
      <div className="relative rounded-2xl p-4 sm:p-5 bg-[#6B1D2F] text-white shadow-xl shadow-rose-950/40 border border-amber-400/30 overflow-hidden mb-4 group transition-transform duration-300 hover:scale-[1.01]">
        {/* Card Ambient Glow & Holographic Shine */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none" />

        {/* Card Header: Chip + Wireless Waves */}
        <div className="flex items-center justify-between relative z-10 mb-3">
          <div className="flex items-center gap-2">
            {/* Metallic EMV Gold Chip Icon */}
            <div className="w-8 h-6 rounded-md bg-[#6B1D2F] border border-amber-200 shadow-inner flex items-center justify-center p-0.5">
              <div className="w-full h-full border border-yellow-700/60 rounded-xs flex flex-col justify-around py-0.5">
                <div className="w-full h-px bg-yellow-800/40" />
                <div className="w-full h-px bg-yellow-800/40" />
              </div>
            </div>
            {/* Contactless Waves */}
            <span className="text-amber-300 text-xs font-mono font-bold flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 -rotate-90" />
              <span className="font-vidyasetu text-[13px] font-bold">Vidyasetu</span>
              <span>Pay</span>
            </span>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 px-2 py-0.5 rounded-full bg-white/10 border border-white/20">
            SMART PASS
          </span>
        </div>

        {/* Student Identification & Class */}
        <div className="relative z-10 mb-3">
          <div className="text-[10px] text-slate-300 uppercase tracking-widest">Student Cardholder</div>
          <div className="text-base sm:text-lg font-black tracking-wider text-white">
            {studentInfo.name.toUpperCase()}
          </div>
          <div className="text-[11px] font-mono text-amber-200 mt-0.5">
            ADM: {studentInfo.admissionNo} • {studentInfo.class}
          </div>
        </div>

        {/* Outstanding Balance Banner */}
        <div className="relative z-10 pt-2.5 border-t border-white/15 flex items-center justify-between">
          <div>
            <div className="text-[9.5px] uppercase tracking-wider text-slate-300">Outstanding Balance</div>
            <div className={`text-xl sm:text-2xl font-black tracking-tight ${
              studentInfo.feesDue === 0 ? 'text-emerald-300' : 'text-rose-300'
            }`}>
              {studentInfo.feesDue === 0 ? '₹ 0.00' : `₹ ${studentInfo.feesDue.toLocaleString('en-IN')}`}
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold shadow-sm ${
            studentInfo.feesDue === 0 
              ? 'bg-emerald-500 text-white' 
              : 'bg-rose-500/90 text-white animate-pulse'
          }`}>
            {studentInfo.feesDue === 0 ? 'PAID IN FULL ✓' : 'INSTALMENT 3 DUE'}
          </span>
        </div>
      </div>

      {/* Segmented Dual Fee Progress Bar */}
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-emerald-600 dark:text-emerald-400">
            ₹{studentInfo.feesPaid.toLocaleString('en-IN')} Paid (67%)
          </span>
          <span className="text-rose-600 dark:text-rose-400">
            ₹{studentInfo.feesDue.toLocaleString('en-IN')} Due (33%)
          </span>
        </div>
        
        {/* Dual Progress Track */}
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex shadow-inner">
          <div 
            style={{ width: `${(studentInfo.feesPaid / studentInfo.feesTotal) * 100}%` }}
            className="h-full bg-[#6B1D2F] transition-all duration-700"
            title={`Paid: ₹${studentInfo.feesPaid.toLocaleString('en-IN')}`}
          />
          <div 
            style={{ width: `${(studentInfo.feesDue / studentInfo.feesTotal) * 100}%` }}
            className="h-full bg-[#6B1D2F] transition-all duration-700"
            title={`Due: ₹${studentInfo.feesDue.toLocaleString('en-IN')}`}
          />
        </div>
      </div>

      {/* Installment Milestones */}
      <div className="space-y-2 text-xs mb-4">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-800 dark:text-white">Term 1 (Tuition & Admission)</div>
            <div className="text-[10px] text-slate-400">Paid on 10-Apr-2025 • Ref: TXN_9841</div>
          </div>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-[11px]">
            <Check className="w-3.5 h-3.5" /> ₹12,250
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-800 dark:text-white">Term 2 (Labs & Library)</div>
            <div className="text-[10px] text-slate-400">Paid on 15-Jul-2025 • Ref: TXN_6203</div>
          </div>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-[11px]">
            <Check className="w-3.5 h-3.5" /> ₹12,250
          </span>
        </div>

        <div className={`p-2.5 rounded-xl border flex items-center justify-between transition-colors ${
          studentInfo.feesDue === 0
            ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/40'
            : 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/30'
        }`}>
          <div>
            <div className="font-bold text-slate-800 dark:text-white">Term 3 (Exams & Annual Sports)</div>
            <div className="text-[10px] text-slate-400">
              {studentInfo.feesDue === 0 ? 'Paid Online • Verified' : 'Due by 15-Nov-2025 • 25 Days Remaining'}
            </div>
          </div>
          <span className={`font-bold flex items-center gap-1 text-[11px] ${
            studentInfo.feesDue === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}>
            {studentInfo.feesDue === 0 ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            ₹12,000
          </span>
        </div>
      </div>

      {/* Quick Action CTA Buttons */}
      <div className="flex gap-2.5">
        <button 
          onClick={() => {
            if (studentInfo.feesDue === 0) {
              setShowFeeReceiptModal(true);
            } else {
              setShowPaymentModal(true);
            }
          }}
          className={`flex-1 py-3 px-4 font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
            studentInfo.feesDue === 0
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-[#6B1D2F] hover:from-[#6B1D2F] hover:to-[#6B1D2F] text-white shadow-rose-900/20'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span>{studentInfo.feesDue === 0 ? 'Fee Settled — View Receipt' : 'Pay ₹12,000 Online Now'}</span>
        </button>
        
        <button 
          onClick={() => setShowFeeReceiptModal(true)}
          className="px-3.5 py-3 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-white font-bold text-xs rounded-xl border border-slate-200 dark:border-white/10 transition-all active:scale-95 cursor-pointer flex items-center justify-center"
          title="Print Official Receipt"
        >
          <Printer className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  // ---- Standalone page shell for a focused view (h1 title + content only) ----
  const standalonePage = (title: string, content: React.ReactNode) => (
    <div className="space-y-5 pb-20 sm:pb-6 relative">
      <h2 className="text-2xl font-black text-[#6B1D2F] dark:text-white m-0 tracking-tight">
        {title}
      </h2>
      {content}
    </div>
  );

  // ============================================================
  // Focused standalone pages (rendered when `view` is set).
  // When `view` is undefined (or 'summary'), the full combined
  // dashboard below is returned unchanged.
  // ============================================================
  if (view === 'homework') {
    return standalonePage('My Assignments', homeworkSection);
  }
  if (view === 'attendance') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-20 sm:pb-6">
        <div className="lg:col-span-7">
          <MonthlyAttendanceCalendar onBack={onNavigate ? () => onNavigate('dashboard') : undefined} />
        </div>
        <div className="lg:col-span-5 bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">Attendance Summary</h3>
              <p className="text-xs text-slate-400 mt-0.5">Term 2026-27 • CBSE Compliance</p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
              {meetsCbse ? `≥${CBSE_CUTOFF}% Compliant` : `Below ${CBSE_CUTOFF}%`}
            </span>
          </div>

          <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="48" className="stroke-rose-100 dark:stroke-white/10" strokeWidth="10" fill="transparent" />
              <circle
                cx="60" cy="60" r="48" stroke="#6B1D2F" strokeWidth="11"
                strokeDasharray={RING_CIRCUMFERENCE} strokeDashoffset={RING_CIRCUMFERENCE - presentArc}
                strokeLinecap="round" fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-[#6B1D2F] dark:text-white">{studentInfo.attendancePercent}%</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Present</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 rounded-2xl bg-[#FAF7F5] dark:bg-white/5">
              <div className="text-[10px] text-slate-400 font-semibold">Present</div>
              <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">22 Days</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FAF7F5] dark:bg-white/5">
              <div className="text-[10px] text-slate-400 font-semibold">Absent</div>
              <div className="text-sm font-extrabold text-rose-500 mt-0.5">1 Day</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FAF7F5] dark:bg-white/5">
              <div className="text-[10px] text-slate-400 font-semibold">Leave</div>
              <div className="text-sm font-extrabold text-amber-500 mt-0.5">1 Day</div>
            </div>
          </div>

          <div className="pt-3 border-t border-rose-100/60 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">CBSE Threshold</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{studentInfo.attendancePercent}% / {CBSE_CUTOFF}% required</span>
            </div>
            <div className="h-2 w-full rounded-full bg-rose-100 dark:bg-white/10 overflow-hidden">
              <div className="h-full rounded-full bg-[#6B1D2F]" style={{ width: `${Math.min(100, studentInfo.attendancePercent)}%` }} />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (view === 'fees') {
    return <StudentFeeTable />;
  }
  if (view === 'results') {
    // Report card rendered inline as a full page: term selector, subject marks
    // table, totals/percentage/grade and the Download / CSV actions.
    return standalonePage(
      'Report Card',
      <div className="bg-white/90 dark:bg-[#1A1114]/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-[#2E1A20] shadow-sm">
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">
              {reportExamLabel}
            </h3>
          </div>
          <button
            onClick={() => setShowReportCardModal(true)}
            className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Full Card</span>
          </button>
        </div>

        {/* Term selector */}
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <label htmlFor="report-term-select-page" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider shrink-0">
            Term
          </label>
          {reportCardExams.length > 0 ? (
            <select
              id="report-term-select-page"
              value={activeExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-bold bg-slate-50 dark:bg-[#0B1A2C] border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-400 cursor-pointer"
            >
              {reportCardExams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.term})
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-slate-400">No published exams yet</span>
          )}
        </div>

        {/* Subject marks table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-[#E3EAF0] dark:border-white/10 rounded-xl">
            <thead className="bg-[#6B1D2F] text-white">
              <tr>
                <th className="p-2.5">#</th>
                <th className="p-2.5">Subject</th>
                <th className="p-2.5 text-center">Max Marks</th>
                <th className="p-2.5 text-center">Marks Obtained</th>
                <th className="p-2.5 text-center">Score</th>
                <th className="p-2.5 text-center">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10 font-medium">
              {reportMarks.map((g, i) => (
                <tr key={`${g.subject}-${i}`} className="hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="p-2.5 font-mono text-slate-400">{i + 1}</td>
                  <td className="p-2.5 font-bold text-[#6B1D2F] dark:text-white">{g.subject}</td>
                  <td className="p-2.5 text-center">{g.max}</td>
                  <td className="p-2.5 text-center font-bold text-blue-700 dark:text-blue-300">{g.total}</td>
                  <td className="p-2.5 text-center text-slate-500 dark:text-slate-400">{g.percent.toFixed(1)}%</td>
                  <td className="p-2.5 text-center font-black text-emerald-700 dark:text-emerald-400">{g.grade}</td>
                </tr>
              ))}
              {reportMarks.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-slate-400">
                    No published marks are available for this examination yet.
                  </td>
                </tr>
              )}
              {reportMarks.length > 0 && (
                <tr className="bg-slate-50 dark:bg-white/5 font-black text-slate-800 dark:text-white">
                  <td className="p-2.5" colSpan={2}>Total / Aggregate</td>
                  <td className="p-2.5 text-center">{reportMax}</td>
                  <td className="p-2.5 text-center text-blue-800 dark:text-blue-300">{reportObtained}</td>
                  <td className="p-2.5 text-center">{reportPercent.toFixed(1)}%</td>
                  <td className="p-2.5 text-center text-emerald-700 dark:text-emerald-400">{reportGrade}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Summary badges */}
        {reportMarks.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 mt-4 rounded-xl bg-[#159D96]/10 border border-[#159D96]/30 text-xs">
            <div>
              <span className="text-slate-600 dark:text-slate-300 block">Overall Percentage:</span>
              <span className="text-xl font-black text-[#159D96] dark:text-emerald-300">
                {reportPercent.toFixed(1)}% ({reportPercent >= 60 ? 'Distinction' : 'Pass'})
              </span>
            </div>
            <div>
              <span className="text-slate-600 dark:text-slate-300 block">Aggregate Grade:</span>
              <span className="text-xl font-black text-[#159D96] dark:text-emerald-300">{reportGrade}</span>
            </div>
            <div>
              <span className="text-slate-600 dark:text-slate-300 block">Attendance:</span>
              <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">{studentInfo.attendancePercent}%</span>
            </div>
          </div>
        )}

        {/* Export actions */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={handlePrintMarksheet}
            className="flex-1 py-2.5 bg-[#6B1D2F] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Official CBSE Marksheet</span>
          </button>
          <button
            onClick={handleDownloadMarksheetCsv}
            className="px-3 py-2.5 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl border border-[#E3EAF0] dark:border-white/10 flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            title="Export marks as CSV"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 sm:pb-6 relative">
      
      {/* 1. Clean Open Student Header (Directly on Background, Matching Admin & Faculty) */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-1 pt-1">
        {/* Avatar and Student Data */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative group shrink-0">
            <img 
              src="/assets/anoop_avatar.jpg" 
              alt={studentInfo.name} 
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#6B1D2F]/20 shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#FAF7F5] dark:border-[#0F0A0C]"></span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white m-0 tracking-tight">
                {studentInfo.name}
              </h1>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#6B1D2F]/10 text-[#6B1D2F] dark:bg-rose-950/50 dark:text-rose-300">
                CBSE Science
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-bold text-[#6B1D2F] dark:text-rose-400">{studentInfo.class}</span>
              <span>•</span>
              <span className="font-mono">Adm: {studentInfo.admissionNo}</span>
              <span>•</span>
              <span>Roll #{studentInfo.rollNo}</span>
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium italic">
              {studentInfo.schoolName}
            </div>
          </div>
        </div>

        {/* Clean White Metric Pills */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex-1 md:flex-initial bg-white dark:bg-[#1A1114] px-4 py-3 rounded-2xl border border-rose-100 dark:border-[#2E1A20] text-center shadow-2xs">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Attendance</div>
            <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {studentInfo.attendancePercent}%
            </div>
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">{studentInfo.presentDays}/{studentInfo.totalDays} Days</div>
          </div>

          <div 
            onClick={() => setShowFeeReceiptModal(true)}
            className="flex-1 md:flex-initial bg-white dark:bg-[#1A1114] hover:border-[#6B1D2F]/30 px-4 py-3 rounded-2xl border border-rose-100 dark:border-[#2E1A20] text-center transition-all cursor-pointer shadow-2xs group"
          >
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fee Balance</div>
            <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
              ₹{studentInfo.feesDue.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-[#6B1D2F] dark:text-rose-400 font-bold flex items-center justify-center gap-0.5">
              <span>Get Receipt</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Quick access tiles */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-sm sm:text-base font-bold text-[#6B1D2F] dark:text-white m-0">
            Quick Access
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            Academic Session {studentInfo.session}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, idx) => {
            const pastelStyles = [
              'bg-[#D8F5EA] text-[#059669]',
              'bg-[#FCE0F3] text-[#C026D3]',
              'bg-[#D6E4FF] text-[#2563EB]',
              'bg-[#FFE4CC] text-[#EA580C]',
              'bg-[#FFF3C4] text-[#D97706]',
              'bg-[#FFD1D6] text-[#6B1D2F]',
              'bg-[#FFEBD9] text-[#EA580C]',
              'bg-[#E9D8FD] text-[#7C3AED]',
              'bg-[#E5DBFF] text-[#5B21B6]',
            ];
            const tileClass = pastelStyles[idx % pastelStyles.length];
            return (
              <div
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  if (cat.action) cat.action();
                }}
                className={`p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 active:scale-98 group ${
                  activeCategory === cat.id ? 'ring-2 ring-[#6B1D2F] ring-offset-2 ring-offset-[#FAF7F5] dark:ring-offset-[#0F0A0C]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 dark:text-white leading-tight truncate group-hover:text-[#6B1D2F] dark:group-hover:text-rose-400 transition-colors">
                    {cat.title}
                  </div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-1">
                    {cat.stat}
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-2xl ${tileClass} dark:bg-white/10 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}>
                  {cat.icon}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2.5 Equal-Height 3-Column Row: Attendance | Fees | Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* 1. Attendance Card (Donut Gauge Only, No Biometric Check-ins) */}
        <div id="student-attendance-analytics" className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4 scroll-mt-20">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">Attendance</h3>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
              {meetsCbse ? 'CBSE Compliant' : 'Below Cutoff'}
            </span>
          </div>
          <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="48" className="stroke-rose-100 dark:stroke-white/10" strokeWidth="10" fill="transparent" />
              <circle
                cx="60" cy="60" r="48" stroke="#6B1D2F" strokeWidth="11"
                strokeDasharray={RING_CIRCUMFERENCE} strokeDashoffset={RING_CIRCUMFERENCE - presentArc}
                strokeLinecap="round" fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black text-[#6B1D2F] dark:text-white">{studentInfo.attendancePercent}%</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Present</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-xl bg-[#FAF7F5] dark:bg-white/5">
              <div className="text-[10px] text-slate-400 font-semibold">Present</div>
              <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">22 Days</div>
            </div>
            <div className="p-2 rounded-xl bg-[#FAF7F5] dark:bg-white/5">
              <div className="text-[10px] text-slate-400 font-semibold">Absent</div>
              <div className="text-xs font-extrabold text-rose-500">1 Day</div>
            </div>
            <div className="p-2 rounded-xl bg-[#FAF7F5] dark:bg-white/5">
              <div className="text-[10px] text-slate-400 font-semibold">Leave</div>
              <div className="text-xs font-extrabold text-amber-500">1 Day</div>
            </div>
          </div>
        </div>

        {/* 2. Fees Card */}
        <div id="student-fees-analytics" className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4 scroll-mt-20">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">Fee Overview</h3>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${studentInfo.feesDue > 0 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {studentInfo.feesDue > 0 ? 'Due' : 'Cleared'}
            </span>
          </div>
          <div className="text-center py-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Balance Due</div>
            <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              ₹{studentInfo.feesDue.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Academic Session {studentInfo.session}</div>
          </div>
          <button
            onClick={() => setShowInstallmentModal(true)}
            className="w-full py-2.5 rounded-xl bg-[#6B1D2F] hover:bg-[#541524] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            View Fee Installments
          </button>
        </div>

        {/* 3. Notices Card */}
        <div className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">Notices</h3>
            <button
              onClick={() => onNavigate?.('announcements')}
              className="text-xs font-bold text-[#6B1D2F] dark:text-rose-400 hover:underline cursor-pointer"
            >
              See All →
            </button>
          </div>
          <div className="space-y-2.5 flex-1">
            {announcements.slice(0, 3).map((ann) => (
              <div
                key={ann.id}
                onClick={() => onNavigate?.('announcements')}
                className="p-3 rounded-2xl bg-[#FAF7F5] dark:bg-white/5 hover:bg-rose-50/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-slate-800 dark:text-white line-clamp-1">{ann.title}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{ann.publishedDate} • {ann.category}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Side-by-Side Equal-Height Row: Assignments & Daily Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Column: Assignments */}
        <div className="flex flex-col [&>*]:flex-1">
          {homeworkSection}
        </div>

        {/* Right Column: Daily Timetable */}
        <div className="bg-white dark:bg-[#1A1114] rounded-3xl p-5 sm:p-6 border border-rose-100/80 dark:border-[#2E1A20] shadow-xs flex flex-col justify-between transition-all duration-200 hover:shadow-md">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-base text-[#6B1D2F] dark:text-white m-0">
                  Daily Timetable (Thursday)
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Class 11 - Science
              </span>
            </div>

            <div className="space-y-2.5">
              {classSchedule.map((slot, idx) => (
                slot.isBreak ? (
                  <div key={idx} className="py-2 px-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/30 text-center text-xs font-bold text-amber-700 dark:text-amber-400">
                    ☕ {slot.label} • {slot.time}
                  </div>
                ) : (
                  <div 
                    key={idx} 
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                      slot.status === 'Live Now'
                        ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-400 ring-2 ring-blue-400/20 shadow-xs'
                        : 'bg-slate-50/70 dark:bg-[#0B1A2C]/60 border-slate-200/80 dark:border-[#2E1A20]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center ${
                        slot.status === 'Live Now'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                      }`}>
                        {slot.period}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs sm:text-sm text-[#6B1D2F] dark:text-white">{slot.subject}</span>
                          {slot.status === 'Live Now' && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500 text-white animate-pulse">
                              Live Now
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{slot.teacher} • {slot.room}</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-300 font-bold">{slot.time}</span>
                  </div>
                )
              ))}
            </div>
          </div>
      </div>

      {/* ======================================================== */}
      {/* 4. MODAL 1: Printable CBSE 360° Report Card Modal        */}
      {/* ======================================================== */}
      {showReportCardModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                <span className="font-extrabold text-base text-[#6B1D2F]">Official CBSE Progress Report Card</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handlePrintMarksheet}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#6B1D2F] text-white hover:bg-[#00204d] transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button 
                  onClick={handleDownloadMarksheetCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
                <button 
                  onClick={() => setShowReportCardModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Document Body */}
            <div className="p-6 sm:p-8 space-y-6">
              
              {/* Institutional Header with Emblem */}
              <div className="text-center pb-4 border-b-2 border-slate-900/80">
                <img 
                  src="/assets/school_logo.jpg" 
                  alt="School Emblem" 
                  className="w-16 h-16 mx-auto rounded-full object-contain mb-2"
                />
                <h2 className="text-lg sm:text-xl font-black text-[#6B1D2F] uppercase tracking-tight m-0">
                  {studentInfo.schoolName}
                </h2>
                <div className="text-xs text-amber-700 font-serif font-bold">
                  अथातो ब्रह्म जिज्ञासा • CBSE AFFILIATION NO: 2430092
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Knowledge Campus Wing • {reportExamLabel} (Session {activeExam?.academicYear || studentInfo.session})
                </div>
              </div>

              {/* Student Metadata Table */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Student Name</span>
                  <span className="font-bold text-slate-900">{studentInfo.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Admission No.</span>
                  <span className="font-bold font-mono text-slate-900">{studentInfo.admissionNo}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Class & Section</span>
                  <span className="font-bold text-slate-900">{studentInfo.class}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Roll Number</span>
                  <span className="font-bold text-slate-900">#{studentInfo.rollNo}</span>
                </div>
              </div>

              {/* Term selector (same published exams as the dashboard card) */}
              {reportCardExams.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Examination</span>
                  <select
                    value={activeExamId}
                    onChange={(e) => setSelectedExamId(e.target.value)}
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-400 cursor-pointer"
                  >
                    {reportCardExams.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name} ({e.term})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Subject Marks Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-[#6B1D2F] text-white">
                    <tr>
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5 text-center">Max Marks</th>
                      <th className="p-2.5 text-center">Marks Obtained</th>
                      <th className="p-2.5 text-center">Score</th>
                      <th className="p-2.5 text-center">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {reportMarks.map((g, i) => (
                      <tr key={`${g.subject}-${i}`} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono text-slate-400">{i + 1}</td>
                        <td className="p-2.5 font-bold">{g.subject}</td>
                        <td className="p-2.5 text-center">{g.max}</td>
                        <td className="p-2.5 text-center font-bold text-blue-700">{g.total}</td>
                        <td className="p-2.5 text-center text-slate-500">{g.percent.toFixed(1)}%</td>
                        <td className="p-2.5 text-center font-black text-emerald-700">{g.grade}</td>
                      </tr>
                    ))}
                    {reportMarks.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-slate-400">
                          No published marks are available for this examination yet.
                        </td>
                      </tr>
                    )}
                    {reportMarks.length > 0 && (
                      <tr className="bg-slate-50 font-black text-slate-800">
                        <td className="p-2.5" colSpan={2}>Total / Aggregate</td>
                        <td className="p-2.5 text-center">{reportMax}</td>
                        <td className="p-2.5 text-center text-blue-800">{reportObtained}</td>
                        <td className="p-2.5 text-center">{reportPercent.toFixed(1)}%</td>
                        <td className="p-2.5 text-center text-emerald-700">{reportGrade}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Summary Badges */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                <div>
                  <span className="text-slate-600 block">Overall Percentage:</span>
                  <span className="text-xl font-black text-blue-800">
                    {reportMarks.length > 0 ? `${reportPercent.toFixed(1)}% (${reportPercent >= 60 ? 'Distinction' : 'Pass'})` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-600 block">Aggregate Grade:</span>
                  <span className="text-xl font-black text-blue-800">{reportGrade}</span>
                </div>
                <div>
                  <span className="text-slate-600 block">Attendance:</span>
                  <span className="text-xl font-black text-emerald-700">{studentInfo.attendancePercent}%</span>
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-8 flex justify-between items-end text-center text-xs text-slate-500">
                <div>
                  <div className="w-32 border-b border-slate-400 mb-1"></div>
                  <span>Class Teacher</span>
                </div>
                <div>
                  <div className="w-32 border-b border-slate-400 mb-1"></div>
                  <span>Exam Controller</span>
                </div>
                <div>
                  <div className="w-32 border-b border-slate-400 mb-1 font-serif text-slate-800 font-bold">Dr. Matthew</div>
                  <span>Principal</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. MODAL 2: Official Fee Payment Receipt Modal          */}
      {/* ======================================================== */}
      {showFeeReceiptModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <span className="font-extrabold text-base text-[#6B1D2F]">Official Fee Payment Receipt</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#6B1D2F] text-white hover:bg-[#00204d] transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button 
                  onClick={() => setShowFeeReceiptModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              
              <div className="text-center pb-3 border-b border-slate-200">
                <h3 className="font-black text-base text-[#6B1D2F] uppercase m-0">
                  {studentInfo.schoolName}
                </h3>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                  Receipt No: <strong className="text-slate-800">REC-2025-08942</strong> • Date: 18-Oct-2025
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student:</span>
                  <span className="font-bold text-slate-900">{studentInfo.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Admission No:</span>
                  <span className="font-mono font-bold text-slate-900">{studentInfo.admissionNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Class:</span>
                  <span className="font-bold text-slate-900">{studentInfo.class}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Mode:</span>
                  <span className="font-bold text-emerald-700">UPI / NetBanking (Verified)</span>
                </div>
              </div>

              {/* Fee Breakdown */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600">Annual Tuition Fee (Installment 1):</span>
                  <span className="font-bold">₹ 14,500</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600">Science Lab & Computer Practical:</span>
                  <span className="font-bold">₹ 6,000</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600">Library & Activity Subscription:</span>
                  <span className="font-bold">₹ 4,000</span>
                </div>
                <div className="flex justify-between py-2 text-sm font-black border-t-2 border-slate-900">
                  <span className="text-[#6B1D2F]">Total Amount Paid:</span>
                  <span className="text-emerald-700">₹ 24,500</span>
                </div>
                <div className="flex justify-between py-1 text-xs text-rose-600 font-bold">
                  <span>Balance Outstanding (Installment 3):</span>
                  <span>₹ 12,000</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                <span className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Transaction Authorized & Digitally Stamped
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5.5 INTERACTIVE ONLINE PAYMENT GATEWAY MODAL             */}
      {/* ======================================================== */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#1A1114] text-slate-900 dark:text-white rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-white/10">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-[#122236] rounded-t-3xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#6B1D2F] text-white flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-[#6B1D2F] dark:text-white m-0">
                    <span className="font-vidyasetu text-base font-bold">Vidyasetu</span> Instant Pay
                  </h4>
                  <div className="text-[10px] text-slate-400">256-bit SSL Secure Payment Gateway</div>
                </div>
              </div>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5">
              
              {/* Payment Success State */}
              {isFeePaidSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-lg animate-bounce">
                    <CheckCheck className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white m-0">Payment Successful!</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ₹12,000 received for <strong>{studentInfo.name}</strong> (Adm: {studentInfo.admissionNo})
                  </p>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-xs font-mono">
                    Transaction ID: <span className="font-bold text-emerald-600">TXN_984128521</span>
                  </div>
                  <div className="pt-3 flex gap-2">
                    <button
                      onClick={() => {
                        setShowPaymentModal(false);
                        setShowFeeReceiptModal(true);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-[#6B1D2F] text-white text-xs font-bold hover:bg-[#6B1D2F] transition-all cursor-pointer"
                    >
                      View Receipt
                    </button>
                    <button
                      onClick={() => setShowPaymentModal(false)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Amount to Pay Card */}
                  <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/40 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Total Due (Term 3)</span>
                      <span className="text-2xl font-black text-[#6B1D2F] dark:text-white">₹12,000.00</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-bold">
                      Verified Invoice
                    </span>
                  </div>

                  {/* Payment Methods Tabs */}
                  <div className="flex rounded-xl bg-slate-100 dark:bg-white/5 p-1 text-xs font-bold">
                    <button
                      onClick={() => setPaymentMethod('upi')}
                      className={`flex-1 py-2 rounded-lg transition-all ${
                        paymentMethod === 'upi'
                          ? 'bg-white dark:bg-[#122236] text-[#6B1D2F] dark:text-white shadow-xs font-black'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      UPI / QR
                    </button>
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`flex-1 py-2 rounded-lg transition-all ${
                        paymentMethod === 'card'
                          ? 'bg-white dark:bg-[#122236] text-[#6B1D2F] dark:text-white shadow-xs font-black'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Card
                    </button>
                    <button
                      onClick={() => setPaymentMethod('netbanking')}
                      className={`flex-1 py-2 rounded-lg transition-all ${
                        paymentMethod === 'netbanking'
                          ? 'bg-white dark:bg-[#122236] text-[#6B1D2F] dark:text-white shadow-xs font-black'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      NetBanking
                    </button>
                  </div>

                  {/* Method 1: UPI / QR Code */}
                  {paymentMethod === 'upi' && (
                    <div className="space-y-4 text-center">
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 inline-block shadow-sm">
                        {/* Dynamic QR Box */}
                        <div className="w-40 h-40 bg-slate-100 dark:bg-white p-2 rounded-xl flex flex-col items-center justify-center relative mx-auto">
                          <img 
                            src="/assets/school_logo.jpg" 
                            alt="Logo" 
                            className="w-8 h-8 rounded-full border border-amber-400 object-contain p-0.5 bg-white shadow-xs z-10" 
                          />
                          <div className="text-[9px] font-mono text-slate-800 font-bold mt-1 text-center">
                            Scan with GPay / PhonePe / Paytm
                          </div>
                          <div className="text-[8px] text-slate-500 mt-0.5">UPI ID: bvihss@icici</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-xs">
                        <span className="font-mono text-slate-600 dark:text-slate-300">bvihss.fees@icici</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText('bvihss.fees@icici');
                            setUpiCopied(true);
                            setTimeout(() => setUpiCopied(false), 2000);
                          }}
                          className="flex items-center gap-1 font-bold text-blue-600 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{upiCopied ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Method 2: Card */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-3 text-left">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 block mb-1">Card Number</label>
                        <input 
                          type="text" 
                          defaultValue="4532 •••• •••• 8941" 
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 font-mono" 
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-bold text-slate-500 block mb-1">Expiry</label>
                          <input 
                            type="text" 
                            defaultValue="08/28" 
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 font-mono text-center" 
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-500 block mb-1">CVV</label>
                          <input 
                            type="password" 
                            defaultValue="•••" 
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 font-mono text-center" 
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Method 3: NetBanking */}
                  {paymentMethod === 'netbanking' && (
                    <div className="space-y-2 text-xs">
                      {['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank'].map((bank, i) => (
                        <div key={i} className="p-3 rounded-xl border border-slate-200 dark:border-white/10 hover:border-blue-500 cursor-pointer flex items-center justify-between font-bold">
                          <span>{bank}</span>
                          <span className="text-emerald-500">Fast Pay</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Complete Payment Button */}
                  <button
                    disabled={isPaymentProcessing}
                    onClick={() => {
                      setIsPaymentProcessing(true);
                      setTimeout(() => {
                        setIsPaymentProcessing(false);
                        setIsFeePaidSuccess(true);
                      }, 1200);
                    }}
                    className="w-full py-3.5 rounded-2xl bg-[#6B1D2F] hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
                  >
                    {isPaymentProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Verifying Secure Bank Transfer...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Pay ₹12,000 Securely</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Van Tracking & GPS Modal */}
      <VanTrackingModal
        isOpen={showVanModal}
        onClose={() => setShowVanModal(false)}
        defaultTab="tracking"
      />

      {/* Fee Installments Breakdown Modal */}
      <FeeInstallmentModal
        isOpen={showInstallmentModal}
        onClose={() => setShowInstallmentModal(false)}
      />

      {/* Assignment Submission Modal */}
      {submittingHwId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmHomeworkSubmit}
            className="bg-white dark:bg-[#1A1114] border border-rose-100 dark:border-[#2E1A20] rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-rose-100/70 dark:border-white/10">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white m-0">Submit Assignment</h3>
                <p className="text-xs text-slate-400 mt-0.5">Attach your PDF/document and optional notes for your teacher.</p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittingHwId(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block border-2 border-dashed border-rose-200 dark:border-[#2E1A20] rounded-2xl p-5 text-center cursor-pointer hover:border-[#6B1D2F] transition-colors bg-[#FAF7F5] dark:bg-white/5">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.png"
                onChange={(e) => setSubmissionFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <FileText className="w-7 h-7 text-[#6B1D2F] dark:text-rose-400 mx-auto mb-2" />
              <div className="text-xs font-bold text-slate-800 dark:text-white">
                {submissionFile ? submissionFile.name : 'Click to attach PDF, DOCX, or Image'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {submissionFile ? `${(submissionFile.size / 1024).toFixed(1)} KB` : 'Max file size 10 MB'}
              </div>
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Submission Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={submissionNote}
                onChange={(e) => setSubmissionNote(e.target.value)}
                placeholder="Add any comments or answers for your teacher..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F5] dark:bg-white/5 border border-rose-100 dark:border-[#2E1A20] text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6B1D2F]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSubmittingHwId(null)}
                className="px-4 py-2.5 rounded-xl border border-rose-200 dark:border-[#2E1A20] text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#6B1D2F] hover:bg-[#541524] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Submit Assignment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
