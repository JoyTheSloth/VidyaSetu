import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar, Save, Users, Download, Printer, BarChart3, UserCheck, Info,
  CheckCircle2, CalendarDays, ClipboardList, X, ChevronRight, ChevronLeft, ShieldCheck, Clock, Eye, CheckSquare, Square,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceRecord, StaffAttendanceRecord } from '../../types';
import { downloadCSV, printReport } from '../../utils/download';
import { SubjectDetailsModal, SubjectAssignment } from '../common/SubjectDetailsModal';

/* ------------------------------------------------------------------ */
/* Types & constants                                                   */
/* ------------------------------------------------------------------ */
type Status = 'Present' | 'Absent' | 'Late' | 'Excused';
type StaffStatus = 'Present' | 'Absent' | 'Half Day' | 'On Leave';
const STATUSES: Status[] = ['Present', 'Absent', 'Late', 'Excused'];
const STAFF_STATUSES: StaffStatus[] = ['Present', 'Absent', 'Half Day', 'On Leave'];

const ATT_PILL: Record<Status, string> = {
  Present: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
  Absent: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900',
  Late: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
  Excused: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900',
};
const STAFF_PILL: Record<StaffStatus, string> = {
  Present: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
  Absent: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900',
  'Half Day': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
  'On Leave': 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900',
};
const ACTIVE_BTN: Record<Status, string> = {
  Present: 'bg-emerald-600 text-white ring-2 ring-emerald-500/30',
  Absent: 'bg-rose-600 text-white ring-2 ring-rose-500/30',
  Late: 'bg-amber-500 text-white ring-2 ring-amber-400/30',
  Excused: 'bg-sky-600 text-white ring-2 ring-sky-500/30',
};
const ACTIVE_STAFF_BTN: Record<StaffStatus, string> = {
  Present: 'bg-emerald-600 text-white ring-2 ring-emerald-500/30',
  Absent: 'bg-rose-600 text-white ring-2 ring-rose-500/30',
  'Half Day': 'bg-amber-500 text-white ring-2 ring-amber-400/30',
  'On Leave': 'bg-sky-600 text-white ring-2 ring-sky-500/30',
};
const INACTIVE_BTN = 'bg-slate-100 dark:bg-[#0B1A2C] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10';

/* compact register cells */
const CELL_LETTER: Record<Status, string> = { Present: 'P', Absent: 'A', Late: 'L', Excused: 'E' };
const CELL_CLASS: Record<Status, string> = {
  Present: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  Absent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  Late: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  Excused: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
};

/* deterministic color-coded chips per class+section */
const CHIP_PALETTE = [
  'bg-[#159D96]/15 text-[#11847e] border-[#159D96]/40',
  'bg-sky-100 text-sky-700 border-sky-200',
  'bg-amber-100 text-amber-700 border-amber-200',
  'bg-violet-100 text-violet-700 border-violet-200',
  'bg-rose-100 text-rose-700 border-rose-200',
  'bg-indigo-100 text-indigo-700 border-indigo-200',
  'bg-teal-100 text-teal-700 border-teal-200',
  'bg-orange-100 text-orange-700 border-orange-200',
];
function chipColor(cls: string, sec: string): string {
  let h = 0;
  const s = `${cls}-${sec}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return CHIP_PALETTE[h % CHIP_PALETTE.length];
}

/* date helpers — all ISO yyyy-mm-dd, lexicographically comparable.
   Arithmetic runs on UTC day numbers because toISOString() on a local
   midnight moves the date back a day anywhere east of UTC. */
const DAY_MS = 86400000;
const dayNum = (s: string) => Math.floor(Date.parse(s + 'T00:00:00Z') / DAY_MS);
const dayStr = (n: number) => new Date(n * DAY_MS).toISOString().slice(0, 10);
const monthOf = (d: string) => d.slice(0, 7);
function addDays(dateStr: string, n: number): string {
  return dayStr(dayNum(dateStr) + n);
}
/* Monday = 0 … Sunday = 6. 1970-01-01 was a Thursday. */
function weekdayIndex(dateStr: string): number {
  return (dayNum(dateStr) + 3) % 7;
}
function startOfWeek(dateStr: string): string {
  return addDays(dateStr, -weekdayIndex(dateStr));
}
const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const fmtDay = (d: string) =>
  new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' });
function monthEnd(m: string): string {
  const [y, mo] = m.split('-').map(Number);
  const lastDay = new Date(y, mo, 0).getDate();
  return `${m}-${String(lastDay).padStart(2, '0')}`;
}
function pct(attended: number, total: number): number {
  return total ? Math.round((attended / total) * 100) : 0;
}

interface Tally { Present: number; Absent: number; Late: number; Excused: number; total: number; attended: number; rate: number; }
function tally(records: AttendanceRecord[]): Tally {
  const t: Tally = { Present: 0, Absent: 0, Late: 0, Excused: 0, total: 0, attended: 0, rate: 0 };
  records.forEach(r => { if (r.status === 'Present' || r.status === 'Absent' || r.status === 'Late' || r.status === 'Excused') t[r.status]++; });
  t.total = t.Present + t.Absent + t.Late + t.Excused;
  t.attended = t.Present + t.Late;
  t.rate = pct(t.attended, t.total);
  return t;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
type SubTab = 'mark' | 'register' | 'reports' | 'my';
type ReportView = 'Day' | 'Week' | 'Month';
type RegisterMode = 'Day' | 'Week';

export const TeacherAttendance: React.FC = () => {
  const {
    students, teachers, attendance, recordAttendance,
    staffAttendance, recordStaffAttendance, currentUser, showToast,
  } = useApp();

  const isTeacher = currentUser.role === 'TEACHER';
  const isAdmin = currentUser.role === 'ADMIN';

  const latestDate = useMemo(
    () => attendance.reduce((max, a) => (a.date > max ? a.date : max), '2026-10-20'),
    [attendance]
  );

  /* role-scoped class/section pairs */
  const teacherRef = useMemo(
    () => (isTeacher ? (teachers.find(t => t.id === currentUser.id) || teachers.find(t => t.name === currentUser.name)) : undefined),
    [isTeacher, teachers, currentUser]
  );

  const allowedPairs = useMemo(() => {
    if (isTeacher && teacherRef) {
      const seen = new Set<string>();
      const pairs: { class: string; section: string }[] = [];
      teacherRef.classesAssigned.forEach(c => {
        const k = `${c.class}|${c.section}`;
        if (!seen.has(k)) { seen.add(k); pairs.push({ class: c.class, section: c.section }); }
      });
      return pairs;
    }
    const seen = new Set<string>();
    const pairs: { class: string; section: string }[] = [];
    students.forEach(s => {
      const k = `${s.class}|${s.section}`;
      if (!seen.has(k)) { seen.add(k); pairs.push({ class: s.class, section: s.section }); }
    });
    return pairs;
  }, [isTeacher, teacherRef, students]);

  const availableClasses = useMemo(
    () => Array.from(new Set(allowedPairs.map(p => p.class))).sort((a, b) => Number(a) - Number(b) || a.localeCompare(b)),
    [allowedPairs]
  );
  const sectionsFor = (cls: string) => Array.from(new Set(allowedPairs.filter(p => p.class === cls).map(p => p.section)));

  const firstPair = allowedPairs[0];

  const [subTab, setSubTab] = useState<SubTab>('mark');
  const [selectedClass, setSelectedClass] = useState<string>(firstPair?.class ?? '10');
  const [selectedSection, setSelectedSection] = useState<string>(firstPair?.section ?? 'A');
  const [selectedDate, setSelectedDate] = useState<string>(latestDate);
  const [reportMonth, setReportMonth] = useState<string>(monthOf(latestDate));
  const [period, setPeriod] = useState<string>('all'); // 'all' | '1'..'8'
  const [reportView, setReportView] = useState<ReportView>('Day');
  const [regMode, setRegMode] = useState<RegisterMode>('Week');
  const [regCell, setRegCell] = useState<{ studentId: string; date: string } | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [detailSubject, setDetailSubject] = useState<SubjectAssignment | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // If role/scope changes and current selection is no longer valid, snap to first allowed pair.
  useEffect(() => {
    if (!allowedPairs.some(p => p.class === selectedClass && p.section === selectedSection)) {
      if (firstPair) { setSelectedClass(firstPair.class); setSelectedSection(firstPair.section); }
    }
    if (subTab === 'my' && !isTeacher) setSubTab('mark');
  }, [allowedPairs, selectedClass, selectedSection, subTab, isTeacher, firstPair]);

  const roster = useMemo(
    () => students.filter(s => s.class === selectedClass && s.section === selectedSection).sort((a, b) => a.rollNo - b.rollNo),
    [students, selectedClass, selectedSection]
  );

  /* ---- Mark tab: local status state ---- */
  const [localStatus, setLocalStatus] = useState<Record<string, Status>>({});
  useEffect(() => {
    const map: Record<string, Status> = {};
    roster.forEach(s => {
      const existing = attendance.find(a => a.studentId === s.id && a.date === selectedDate);
      map[s.id] = existing?.status ?? 'Present';
    });
    setLocalStatus(map);
    setSelectedIds(new Set());
  }, [roster, selectedDate]); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = (id: string, st: Status) => setLocalStatus(prev => ({ ...prev, [id]: st }));
  const markAll = (st: Status) => {
    const updated: Record<string, Status> = {};
    roster.forEach(s => { updated[s.id] = st; });
    setLocalStatus(updated);
  };

  /* ---- Selective marking: tick specific students, then apply one status ---- */
  const toggleSelect = (id: string) => setSelectedIds(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });
  const allSelected = roster.length > 0 && roster.every(s => selectedIds.has(s.id));
  const toggleSelectAll = () => setSelectedIds(prev =>
    prev.size === roster.length ? new Set<string>() : new Set(roster.map(s => s.id))
  );
  const markSelected = (st: Status) => {
    setLocalStatus(prev => {
      const next = { ...prev };
      selectedIds.forEach(id => { next[id] = st; });
      return next;
    });
    setSelectedIds(new Set());
  };

  /* ---- Individual student attendance data (term-to-date), independent of today's edit ---- */
  const studentData = useMemo(() => {
    const map: Record<string, { rate: number; attended: number; total: number }> = {};
    roster.forEach(s => {
      const recs = attendance.filter(a => a.studentId === s.id);
      const attended = recs.filter(a => a.status === 'Present' || a.status === 'Late').length;
      map[s.id] = { attended, total: recs.length, rate: recs.length ? Math.round((attended / recs.length) * 100) : 0 };
    });
    return map;
  }, [roster, attendance]);

  const classRate = roster.length
    ? Math.round((roster.filter(s => (localStatus[s.id] ?? 'Present') === 'Present' || (localStatus[s.id] ?? 'Present') === 'Late').length / roster.length) * 100)
    : 0;

  const periodNum = period === 'all' ? undefined : Number(period);

  const handleSave = () => {
    if (roster.length === 0) { showToast('No students in this class/section', 'error'); return; }
    const recs: AttendanceRecord[] = roster.map(student => ({
      id: `att_${student.id}_${selectedDate}${periodNum ? `_p${periodNum}` : ''}`,
      date: selectedDate,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      ...(periodNum ? { period: periodNum } : {}),
      status: localStatus[student.id] ?? 'Present',
    }));
    recordAttendance(recs);
    showToast(periodNum
      ? `Period ${periodNum} attendance saved for Class ${selectedClass}-${selectedSection} (${recs.length} students)`
      : `Attendance saved for Class ${selectedClass}-${selectedSection} on ${selectedDate} (${recs.length} students)`);
  };

  const dayPresent = Object.values(localStatus).filter(s => s === 'Present').length;
  const dayAbsent = Object.values(localStatus).filter(s => s === 'Absent').length;
  const dayLate = Object.values(localStatus).filter(s => s === 'Late').length;
  const dayExcused = Object.values(localStatus).filter(s => s === 'Excused').length;

  /* ---- Reports: range records & summaries ---- */
  const scoped = useMemo(
    () => attendance.filter(a => a.class === selectedClass && a.section === selectedSection),
    [attendance, selectedClass, selectedSection]
  );

  const rangeFor = (view: ReportView): { from: string; to: string; label: string } => {
    if (view === 'Day') return { from: selectedDate, to: selectedDate, label: selectedDate };
    if (view === 'Week') { const from = startOfWeek(selectedDate); return { from, to: addDays(from, 6), label: `${from} to ${addDays(from, 6)}` }; }
    return { from: `${reportMonth}-01`, to: monthEnd(reportMonth), label: reportMonth };
  };

  const inRange = (view: ReportView, periodFilter: boolean) => {
    const { from, to } = rangeFor(view);
    return scoped.filter(a => a.date >= from && a.date <= to && (!periodFilter || (a.period === periodNum)));
  };

  const periodFiltered = period !== 'all';

  /* ---- Register: daily overview + weekly grid ---- */
  const weekStart = useMemo(() => startOfWeek(selectedDate), [selectedDate]);
  const weekDays = useMemo(() => [0, 1, 2, 3, 4, 5].map(i => addDays(weekStart, i)), [weekStart]);

  /* One roll-call per student per day; period-tagged rows backfill a day with no full-day save. */
  const cellMap = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    scoped.forEach(a => { if (!a.period) map.set(`${a.studentId}|${a.date}`, a); });
    scoped.forEach(a => {
      if (!a.period) return;
      const key = `${a.studentId}|${a.date}`;
      if (!map.has(key)) map.set(key, a);
    });
    return map;
  }, [scoped]);

  const weekRows = useMemo(
    () => roster.map(s => {
      const cells = weekDays.map(d => cellMap.get(`${s.id}|${d}`) ?? null);
      return { student: s, cells, t: tally(cells.filter(Boolean) as AttendanceRecord[]) };
    }),
    [roster, weekDays, cellMap]
  );

  const weekDayAverages = useMemo(
    () => weekDays.map((date, i) => ({
      date,
      t: tally(weekRows.map(r => r.cells[i]).filter(Boolean) as AttendanceRecord[]),
    })),
    [weekDays, weekRows]
  );

  const weekClassTally = useMemo(
    () => tally(weekRows.reduce<AttendanceRecord[]>(
      (acc, r) => acc.concat(r.cells.filter((c): c is AttendanceRecord => c !== null), []),
      []
    )),
    [weekRows]
  );

  const dayClassRows = useMemo(
    () => allowedPairs.map(pair => {
      const recs = attendance.filter(
        a => a.date === selectedDate && a.class === pair.class && a.section === pair.section
      );
      return {
        pair,
        recCount: recs.length,
        enrolled: students.filter(s => s.class === pair.class && s.section === pair.section).length,
        t: tally(recs),
      };
    }),
    [allowedPairs, attendance, students, selectedDate]
  );

  const dayTotals = useMemo(() => ({
    t: tally(attendance.filter(a =>
      a.date === selectedDate && allowedPairs.some(p => p.class === a.class && p.section === a.section)
    )),
    classesMarked: dayClassRows.filter(r => r.recCount > 0).length,
    classesTotal: dayClassRows.length,
    enrolled: dayClassRows.reduce((n, r) => n + r.enrolled, 0),
  }), [attendance, allowedPairs, selectedDate, dayClassRows]);

  const regDayRows = useMemo(
    () => roster.map(s => ({ student: s, rec: cellMap.get(`${s.id}|${selectedDate}`) ?? null })),
    [roster, cellMap, selectedDate]
  );

  const setRegisterStatus = (studentId: string, date: string, status: Status) => {
    const s = students.find(x => x.id === studentId);
    if (!s) return;
    const existing = cellMap.get(`${studentId}|${date}`);
    recordAttendance([{
      id: existing?.id ?? `att_${studentId}_${date}`,
      date,
      studentId,
      studentName: s.name,
      class: s.class,
      section: s.section,
      status,
      ...(existing?.remarks ? { remarks: existing.remarks } : {}),
    }]);
    setRegCell(null);
    showToast(`${s.name} · ${fmtDay(date)} marked ${status}`, 'success');
  };

  const downloadRegister = () => {
    const scopeLabel = `Class_${selectedClass}-${selectedSection}`;
    if (regMode === 'Week') {
      const rows: (string | number)[][] = [
        ['Roll No', 'Student', ...weekDays.map(fmtDay), 'Sessions', 'Attendance %'],
        ...weekRows.map(({ student, cells, t }) => [
          student.rollNo, student.name,
          ...cells.map(c => (c ? CELL_LETTER[c.status] : '—')),
          t.total, `${t.rate}%`,
        ]),
      ];
      downloadCSV(`register_${scopeLabel}_week_${weekStart}.csv`, rows);
    } else {
      const rows: (string | number)[][] = [
        ['Roll No', 'Student', 'Class', 'Section', 'Date', 'Status', 'Remarks'],
        ...regDayRows.map(({ student, rec }) => [
          student.rollNo, student.name, student.class, student.section, selectedDate,
          rec ? rec.status : 'Not marked', rec?.remarks ?? '',
        ]),
      ];
      downloadCSV(`register_${scopeLabel}_${selectedDate}.csv`, rows);
    }
    showToast('Register downloaded');
  };

  const summaryRows = useMemo(() => {
    if (reportView === 'Day') return [];
    const { from, to } = rangeFor(reportView);
    return roster.map(student => {
      const recs = scoped.filter(a =>
        a.studentId === student.id && a.date >= from && a.date <= to && (!periodFiltered || a.period === periodNum)
      );
      return { student, t: tally(recs) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportView, roster, scoped, period, periodFiltered, selectedDate, reportMonth]);

  // Day-view records (with period fallback note).
  const dayRecordsRaw = scoped.filter(a => a.date === selectedDate);
  const dayRecordsPeriod = periodFiltered ? dayRecordsRaw.filter(a => a.period === periodNum) : dayRecordsRaw;
  const usingPeriodFallback = periodFiltered && dayRecordsPeriod.length === 0 && dayRecordsRaw.length > 0;
  const dayRecordsToRender = usingPeriodFallback ? dayRecordsRaw : dayRecordsPeriod;

  const classWiseRows = useMemo(() => {
    const from = `${reportMonth}-01`, to = monthEnd(reportMonth);
    return allowedPairs.map(pair => {
      const recs = attendance.filter(a => a.class === pair.class && a.section === pair.section && a.date >= from && a.date <= to);
      const enrolled = students.filter(s => s.class === pair.class && s.section === pair.section).length;
      return { pair, t: tally(recs), enrolled };
    });
  }, [allowedPairs, attendance, students, reportMonth]);

  /* ---- Downloads ---- */
  const downloadReport = () => {
    const { label } = rangeFor(reportView);
    const scopeLabel = `Class_${selectedClass}-${selectedSection}`;
    if (reportView === 'Day') {
      const rows: (string | number | undefined)[][] = [
        ['Roll No', 'Student', 'Class', 'Section', 'Date', 'Period', 'Status'],
        ...dayRecordsToRender.map(r => [
          (students.find(s => s.id === r.studentId)?.rollNo ?? ''),
          r.studentName, r.class, r.section, r.date, r.period ?? '—', r.status,
        ]),
      ];
      downloadCSV(`attendance_${scopeLabel}_${label}.csv`, rows);
    } else {
      const rows: (string | number | undefined)[][] = [
        ['Roll No', 'Student', 'Class', 'Section', 'Present', 'Absent', 'Late', 'Excused', 'Sessions', 'Attendance %'],
        ...summaryRows.map(({ student, t }) => [
          student.rollNo, student.name, student.class, student.section,
          t.Present, t.Absent, t.Late, t.Excused, t.total, `${t.rate}%`,
        ]),
      ];
      downloadCSV(`attendance_${scopeLabel}_${reportView.toLowerCase()}_${label}.csv`, rows);
    }
    showToast('Attendance report downloaded');
  };

  const printReportView = () => {
    const { label } = rangeFor(reportView);
    const head = `<tr><th>Roll</th><th>Student</th><th>Present</th><th>Absent</th><th>Late</th><th>Excused</th><th>Sessions</th><th>%</th></tr>`;
    let body = '';
    if (reportView === 'Day') {
      body = `<table>${`<tr><th>Roll</th><th>Student</th><th>Status</th></tr>`}${dayRecordsToRender.map(r => {
        const roll = students.find(s => s.id === r.studentId)?.rollNo ?? '';
        return `<tr><td>${roll}</td><td>${r.studentName}</td><td>${r.status}</td></tr>`;
      }).join('')}</table>`;
    } else {
      body = `<table>${head}${summaryRows.map(({ student, t }) =>
        `<tr><td>${student.rollNo}</td><td>${student.name}</td><td>${t.Present}</td><td>${t.Absent}</td><td>${t.Late}</td><td>${t.Excused}</td><td>${t.total}</td><td>${t.rate}%</td></tr>`
      ).join('')}</table>`;
    }
    printReport('Attendance Report', `<div class="brand">Vidyasetu</div><h1>Attendance Report</h1><div class="sub">Class ${selectedClass}-${selectedSection} • ${reportView} • ${label}${periodFiltered ? ` • Period ${periodNum}` : ''}</div>${body}`);
  };

  /* ---- My Attendance (teacher) ---- */
  const teacherStaffId = teacherRef?.id ?? currentUser.id;
  const department = teacherRef?.department || teacherRef?.classesAssigned?.[0]?.subject || 'General';
  const [myDate, setMyDate] = useState<string>(latestDate);
  const [myStatus, setMyStatus] = useState<StaffStatus>(() => {
    const rec = staffAttendance.find(r => r.staffId === teacherStaffId && r.date === latestDate);
    return (rec?.status as StaffStatus) ?? 'Present';
  });
  const [myRemarks, setMyRemarks] = useState('');
  useEffect(() => {
    const rec = staffAttendance.find(r => r.staffId === teacherStaffId && r.date === myDate);
    setMyStatus(((rec?.status as StaffStatus) ?? 'Present'));
    setMyRemarks(rec?.remarks ?? '');
  }, [myDate, teacherStaffId]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveMyAttendance = () => {
    const rec: StaffAttendanceRecord = {
      id: `sat_${teacherStaffId}_${myDate}`,
      date: myDate,
      staffId: teacherStaffId,
      staffName: currentUser.name,
      department,
      status: myStatus,
      ...(myRemarks.trim() ? { remarks: myRemarks.trim() } : {}),
    };
    recordStaffAttendance([rec]);
    showToast(`${myStatus} marked for you on ${myDate}`);
  };

  const myMonthRecords = staffAttendance.filter(r => r.staffId === teacherStaffId && monthOf(r.date) === reportMonth);
  const myMonthTally = STAFF_STATUSES.map(s => ({ status: s, count: myMonthRecords.filter(r => r.status === s).length }));
  const myMonthRate = pct(myMonthRecords.filter(r => r.status === 'Present' || r.status === 'Half Day').length, myMonthRecords.length);

  /* individual student modal data */
  const student = selectedStudentId ? students.find(s => s.id === selectedStudentId) : undefined;
  const studentRecords = student
    ? attendance.filter(a => a.studentId === student.id).slice().sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const studentTally = tally(studentRecords);

  const inputCls = 'px-3 py-2 text-sm bg-white dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10 rounded-lg focus:outline-hidden focus:border-[#159D96] cursor-pointer';
  const cardCls = 'bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 shadow-xs';

  const subTabs: { key: SubTab; label: string; icon: React.ReactNode }[] = [
    { key: 'mark', label: 'Mark', icon: <ClipboardList className="w-4 h-4" /> },
    { key: 'register', label: 'Register', icon: <CalendarDays className="w-4 h-4" /> },
    { key: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> },
    ...(isTeacher ? [{ key: 'my' as SubTab, label: 'My Attendance', icon: <UserCheck className="w-4 h-4" /> }] : []),
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className={`${cardCls} p-5`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#159D96]/10 border border-[#159D96]/30 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-[#159D96]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#6B1D2F] dark:text-white m-0">Attendance</h2>
              <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">
                {isTeacher ? `Signed in as ${currentUser.name}` : 'Administrator • full school access'} • {roster.length} students in current class
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#687789] dark:text-slate-400">
            <span className={`flex items-center gap-1 px-2 py-1 rounded border ${isAdmin ? 'bg-[#6B1D2F]/10 text-[#6B1D2F] border-[#6B1D2F]/30 dark:text-white' : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'}`}>
              <ShieldCheck className="w-3.5 h-3.5" /> {currentUser.role}
            </span>
          </div>
        </div>

        {/* Color-coded assigned classes */}
        {isTeacher && teacherRef && teacherRef.classesAssigned.length > 0 && (
          <div className="mt-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#687789] dark:text-slate-400 mb-1.5">Your Assigned Classes</div>
            <div className="flex flex-wrap gap-2">
              {teacherRef.classesAssigned.map((c, i) => (
                <div key={`${c.class}-${c.section}-${i}`} className="flex items-stretch rounded border overflow-hidden">
                  <button
                    onClick={() => { setSelectedClass(c.class); setSelectedSection(c.section); }}
                    className={`px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${chipColor(c.class, c.section)} ${c.class === selectedClass && c.section === selectedSection ? 'ring-2 ring-inset ring-[#159D96]/60' : 'opacity-85 hover:opacity-100'}`}
                  >
                    Class {c.class}-{c.section} · {c.subject}
                  </button>
                  <button
                    onClick={() => setDetailSubject({ class: c.class, section: c.section, subject: c.subject })}
                    title={`See details for ${c.subject}`}
                    className="px-2 flex items-center gap-1 text-[10px] font-bold border-l border-white/40 dark:border-white/10 bg-white/60 dark:bg-white/5 text-[#159D96] hover:bg-white dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3 h-3" /> Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1 flex-wrap border-b border-[#E3EAF0] dark:border-white/10">
        {subTabs.map(t => (
          <button
            key={t.key}
            onClick={() => setSubTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 -mb-px text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              subTab === t.key
                ? 'text-[#159D96] border-[#159D96]'
                : 'text-[#687789] border-transparent hover:text-[#6B1D2F] dark:hover:text-white'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ---------------------------------------------------------------- Mark tab */}
      {subTab === 'mark' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className={`${cardCls} p-4 flex flex-wrap items-center gap-3`}>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Class</label>
              <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className={inputCls}>
                {availableClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Section</label>
              <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className={inputCls}>
                {sectionsFor(selectedClass).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className={`${inputCls} pl-8`} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Period</label>
              <select value={period} onChange={e => setPeriod(e.target.value)} className={inputCls}>
                <option value="all">Full Day</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(p => <option key={p} value={String(p)}>Period {p}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={() => markAll('Present')} className="px-3 py-2 rounded-lg text-xs font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 cursor-pointer">All Present</button>
              <button onClick={() => markAll('Absent')} className="px-3 py-2 rounded-lg text-xs font-bold text-rose-700 bg-rose-100 hover:bg-rose-200 dark:bg-rose-950/50 dark:text-rose-300 cursor-pointer">All Absent</button>
            </div>
          </div>

          {/* Summary strip */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            {[
              { l: 'Enrolled', v: roster.length, c: 'text-[#6B1D2F] dark:text-white' },
              { l: 'Present', v: dayPresent, c: 'text-emerald-600' },
              { l: 'Absent', v: dayAbsent, c: 'text-rose-600' },
              { l: 'Late', v: dayLate, c: 'text-amber-600' },
              { l: 'Excused', v: dayExcused, c: 'text-sky-600' },
              { l: 'Class Rate', v: `${classRate}%`, c: classRate >= 75 ? 'text-emerald-600' : 'text-rose-600' },
            ].map(x => (
              <div key={x.l} className={`${cardCls} p-4`}>
                <div className="text-[11px] font-semibold text-[#687789] uppercase tracking-wider">{x.l}</div>
                <div className={`text-2xl font-bold mt-1 ${x.c}`}>{x.v}</div>
              </div>
            ))}
          </div>

          {/* Selective marking bar */}
          {roster.length > 0 && (
            <div className={`${cardCls} p-3 flex flex-wrap items-center gap-3`}>
              <button
                onClick={toggleSelectAll}
                className="flex items-center gap-1.5 text-xs font-bold text-[#159D96] hover:text-[#11847e] cursor-pointer"
              >
                {allSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                {allSelected ? 'Deselect all' : 'Select all'}
              </button>
              {selectedIds.size > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#6B1D2F] dark:text-white">
                    Mark {selectedIds.size} selected:
                  </span>
                  {STATUSES.map(st => (
                    <button
                      key={st}
                      onClick={() => markSelected(st)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${ACTIVE_BTN[st]} hover:opacity-90 cursor-pointer`}
                    >
                      {st}
                    </button>
                  ))}
                  <button onClick={() => setSelectedIds(new Set())} className="text-xs text-[#687789] hover:text-rose-600 cursor-pointer">Clear</button>
                </div>
              ) : (
                <span className="text-xs text-[#687789]">Tick students to mark only them (selective check), or set each student individually.</span>
              )}
            </div>
          )}

          {/* Roster */}
          <div className={`${cardCls} overflow-hidden`}>
            <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0B1A2C] flex items-center justify-between gap-2">
              <div className="font-bold text-sm text-[#6B1D2F] dark:text-white">
                Class {selectedClass}-{selectedSection}
                {periodNum ? <span className="ml-1 text-[#159D96]">· Period {periodNum}</span> : <span className="ml-1 text-[#687789] font-normal">· Full day</span>}
              </div>
              <div className="text-xs text-[#687789]">{roster.length} students</div>
            </div>

            {roster.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#687789] m-0">No students enrolled in this class/section.</p>
            ) : (
              <div className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                {roster.map(s => {
                  const current = localStatus[s.id] ?? 'Present';
                  const data = studentData[s.id];
                  const checked = selectedIds.has(s.id);
                  return (
                    <div key={s.id} className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/5 ${checked ? 'bg-[#159D96]/5' : ''}`}>
                      <div className="flex items-center gap-3">
                        <button onClick={() => toggleSelect(s.id)} className="text-[#159D96] shrink-0 cursor-pointer" aria-label={`Select ${s.name}`}>
                          {checked ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-300 dark:text-slate-500" />}
                        </button>
                        <div className="w-9 h-9 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10 flex items-center justify-center font-bold text-xs text-[#6B1D2F] dark:text-white shrink-0">{s.rollNo}</div>
                        <div>
                          <button
                            onClick={() => setSelectedStudentId(s.id)}
                            className="font-semibold text-sm text-[#6B1D2F] dark:text-white hover:text-[#159D96] cursor-pointer text-left"
                            title="View individual attendance history"
                          >
                            {s.name}
                          </button>
                          <div className="text-xs text-[#687789] dark:text-slate-400 font-mono">
                            {s.admissionNo}
                            <span className={`ml-2 font-sans font-bold ${data.rate >= 75 ? 'text-emerald-600' : 'text-rose-600'}`} title="Overall attendance (term-to-date)">
                              {data.total ? `${data.rate}% · ${data.attended}/${data.total}` : 'No data'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end flex-wrap">
                        {STATUSES.map(st => (
                          <button
                            key={st}
                            onClick={() => setStatus(s.id, st)}
                            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${current === st ? ACTIVE_BTN[st] : INACTIVE_BTN}`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="p-4 border-t border-[#E3EAF0] dark:border-white/10 flex justify-end">
              <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold cursor-pointer">
                <Save className="w-4 h-4" /> Save Attendance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- Register tab */}
      {subTab === 'register' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className={`${cardCls} p-4 flex flex-wrap items-center gap-3`}>
            <div className="flex items-center gap-1 bg-[#F7F9FC] dark:bg-[#0B1A2C] rounded-lg p-1">
              {(['Day', 'Week'] as RegisterMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => { setRegMode(m); setRegCell(null); }}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                    regMode === m ? 'bg-[#159D96] text-white' : 'text-[#687789] hover:text-[#6B1D2F] dark:hover:text-white'
                  }`}
                >
                  {m === 'Day' ? 'Daily' : 'Weekly'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Class</label>
              <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className={inputCls}>
                {availableClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
              <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className={inputCls}>
                {sectionsFor(selectedClass).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-xs font-semibold text-[#687789]">{regMode === 'Week' ? 'Week of' : 'Date'}</label>
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, regMode === 'Week' ? -7 : -1))}
                className="p-2 rounded-lg bg-[#F7F9FC] hover:bg-slate-100 dark:bg-[#0B1A2C] dark:hover:bg-white/10 text-[#687789] cursor-pointer"
                aria-label={regMode === 'Week' ? 'Previous week' : 'Previous day'}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="relative">
                <CalendarDays className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className={`${inputCls} pl-8`} />
              </div>
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, regMode === 'Week' ? 7 : 1))}
                className="p-2 rounded-lg bg-[#F7F9FC] hover:bg-slate-100 dark:bg-[#0B1A2C] dark:hover:bg-white/10 text-[#687789] cursor-pointer"
                aria-label={regMode === 'Week' ? 'Next week' : 'Next day'}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button onClick={downloadRegister} className="flex items-center gap-1.5 px-3 py-2 bg-[#F7F9FC] hover:bg-slate-100 dark:bg-[#0B1A2C] dark:hover:bg-white/5 text-[#6B1D2F] dark:text-white border border-[#E3EAF0] dark:border-white/10 rounded-lg text-sm font-semibold cursor-pointer">
                <Download className="w-4 h-4" /> Download Register
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs bg-[#F7F9FC] dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10 rounded-lg p-3 text-[#687789] dark:text-slate-300">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#159D96]" />
            <span>
              {isAdmin
                ? <>Administrator view — <b className="text-[#6B1D2F] dark:text-white">every class</b> in the school is in scope and any day cell can be corrected. Click a cell, then pick a status.</>
                : <>Showing <b className="text-[#6B1D2F] dark:text-white">your assigned classes only</b>, read-only. Use the Mark tab for today's roll-call; corrections to a closed day are made by the administrator.</>}
            </span>
          </div>

          {/* Weekly grid */}
          {regMode === 'Week' && (
            <div className={`${cardCls} overflow-hidden`}>
              <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-sm text-[#6B1D2F] dark:text-white">
                  Weekly Register · Class {selectedClass}-{selectedSection} · {fmtDay(weekDays[0])} – {fmtDay(weekDays[5])}
                </div>
                <div className="text-[11px] text-[#687789] font-semibold">P Present · A Absent · L Late · E Excused</div>
              </div>

              {roster.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#687789] m-0">No students enrolled in this class/section.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F7F9FC] dark:bg-[#0B1A2C] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                      <tr>
                        <th className="px-4 py-2.5 text-left">Roll</th>
                        <th className="px-4 py-2.5 text-left">Student</th>
                        {weekDays.map(d => (
                          <th key={d} className={`px-1.5 py-2.5 text-center ${d === selectedDate ? 'bg-[#159D96]/10' : ''}`}>
                            <div className="text-[10px] leading-tight">{WEEKDAY_SHORT[weekdayIndex(d)]}</div>
                            <div className="text-[11px] font-mono normal-case leading-tight">{fmtDay(d)}</div>
                          </th>
                        ))}
                        <th className="px-4 py-2.5 text-right">Week</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                      {weekRows.map(({ student: s, cells, t }) => (
                        <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                          <td className="px-4 py-2 font-mono text-xs text-[#687789]">{s.rollNo}</td>
                          <td className="px-4 py-2">
                            <button
                              onClick={() => setSelectedStudentId(s.id)}
                              className="font-semibold text-sm text-[#6B1D2F] dark:text-white hover:text-[#159D96] text-left cursor-pointer"
                            >
                              {s.name}
                            </button>
                          </td>
                          {cells.map((c, i) => {
                            const date = weekDays[i];
                            const isSelected = regCell?.studentId === s.id && regCell?.date === date;
                            const content = c ? (
                              <span className={`inline-flex w-7 h-7 items-center justify-center rounded-md text-[11px] font-black ${CELL_CLASS[c.status]}`}>
                                {CELL_LETTER[c.status]}
                              </span>
                            ) : (
                              <span className="inline-flex w-7 h-7 items-center justify-center rounded-md text-slate-300 dark:text-slate-600">·</span>
                            );
                            return (
                              <td key={date} className={`px-1.5 py-2 text-center ${date === selectedDate ? 'bg-[#159D96]/5' : ''}`}>
                                {isAdmin ? (
                                  <button
                                    onClick={() => setRegCell(isSelected ? null : { studentId: s.id, date })}
                                    className={`cursor-pointer rounded-lg p-0.5 transition-all ${isSelected ? 'ring-2 ring-[#159D96] ring-offset-1' : 'hover:ring-1 hover:ring-[#159D96]/40'}`}
                                    title={`${s.name} · ${WEEKDAY_SHORT[weekdayIndex(date)]} ${fmtDay(date)}${c ? ` — ${c.status}` : ' — not marked'}`}
                                    aria-label={`Edit ${s.name} on ${date}`}
                                  >
                                    {content}
                                  </button>
                                ) : content}
                              </td>
                            );
                          })}
                          <td className="px-4 py-2 text-right">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                              t.total === 0 ? 'text-[#687789] border-[#E3EAF0] dark:border-white/10'
                                : t.rate >= 90 ? ATT_PILL.Present : t.rate >= 75 ? ATT_PILL.Excused : t.rate > 0 ? ATT_PILL.Late : ATT_PILL.Absent
                            }`}>
                              {t.total === 0 ? '—' : `${t.rate}%`}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="border-t border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0B1A2C]">
                      <tr>
                        <td className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#687789]" colSpan={2}>
                          Day average
                        </td>
                        {weekDayAverages.map(({ date, t }) => (
                          <td key={date} className="px-1.5 py-2.5 text-center text-[11px] font-bold text-[#6B1D2F] dark:text-white">
                            {t.total ? `${t.rate}%` : <span className="font-normal text-[#687789]">—</span>}
                          </td>
                        ))}
                        <td className="px-4 py-2.5 text-right text-[11px] font-bold text-[#159D96]">
                          {weekClassTally.total ? `${weekClassTally.rate}%` : '—'}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}

              {/* Admin inline correction */}
              {isAdmin && regCell && (() => {
                const target = students.find(x => x.id === regCell.studentId);
                if (!target) return null;
                const current = cellMap.get(`${regCell.studentId}|${regCell.date}`);
                return (
                  <div className="p-4 border-t border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0B1A2C] flex flex-wrap items-center gap-2">
                    <div className="text-xs">
                      <span className="font-bold text-[#6B1D2F] dark:text-white">{target.name}</span>
                      <span className="text-[#687789]">
                        {' '}· {WEEKDAY_SHORT[weekdayIndex(regCell.date)]} {fmtDay(regCell.date)} · {current ? `currently ${current.status.toLowerCase()}` : 'not marked'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 ml-auto flex-wrap">
                      {STATUSES.map(st => (
                        <button
                          key={st}
                          onClick={() => setRegisterStatus(regCell.studentId, regCell.date, st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${ACTIVE_BTN[st]}`}
                        >
                          {st}
                        </button>
                      ))}
                      <button
                        onClick={() => setRegCell(null)}
                        className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                        aria-label="Cancel edit"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Daily overview + register */}
          {regMode === 'Day' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { l: 'Roll-call Submitted', v: `${dayTotals.classesMarked}/${dayTotals.classesTotal}`, c: 'text-[#6B1D2F] dark:text-white' },
                  { l: 'Students Enrolled', v: dayTotals.enrolled, c: 'text-[#6B1D2F] dark:text-white' },
                  { l: 'Attended', v: dayTotals.t.attended, c: 'text-emerald-600' },
                  { l: 'Absent', v: dayTotals.t.Absent, c: 'text-rose-600' },
                ].map(x => (
                  <div key={x.l} className={`${cardCls} p-4`}>
                    <div className="text-[11px] font-semibold text-[#687789] uppercase tracking-wider">{x.l}</div>
                    <div className={`text-2xl font-bold mt-1 ${x.c}`}>{x.v}</div>
                  </div>
                ))}
              </div>

              <div className={`${cardCls} overflow-hidden`}>
                <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-[#6B1D2F] dark:text-white">
                    Daily Overview · {WEEKDAY_SHORT[weekdayIndex(selectedDate)]} {fmtDay(selectedDate)}
                  </div>
                  <span className="text-[11px] text-[#687789]">
                    {isAdmin ? 'All classes in the school' : 'Your assigned classes'} · click a row to open its register
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F7F9FC] dark:bg-[#0B1A2C] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                      <tr>
                        <th className="px-5 py-3">Class</th><th className="px-5 py-3">Enrolled</th>
                        <th className="px-5 py-3">Present</th><th className="px-5 py-3">Absent</th>
                        <th className="px-5 py-3">Late</th><th className="px-5 py-3">Excused</th>
                        <th className="px-5 py-3">Attendance</th><th className="px-5 py-3 text-right">Roll-call</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                      {dayClassRows.map(({ pair, t, enrolled, recCount }) => {
                        const active = pair.class === selectedClass && pair.section === selectedSection;
                        return (
                          <tr
                            key={`${pair.class}-${pair.section}`}
                            onClick={() => { setSelectedClass(pair.class); setSelectedSection(pair.section); }}
                            className={`cursor-pointer hover:bg-slate-50/70 dark:hover:bg-white/5 ${active ? 'bg-[#159D96]/5' : ''}`}
                          >
                            <td className="px-5 py-3">
                              <span className={`px-2 py-1 text-xs font-bold rounded border ${chipColor(pair.class, pair.section)}`}>
                                Class {pair.class}-{pair.section}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-[#687789]">{enrolled}</td>
                            <td className="px-5 py-3 text-emerald-600 font-semibold">{t.Present}</td>
                            <td className="px-5 py-3 text-rose-600 font-semibold">{t.Absent}</td>
                            <td className="px-5 py-3 text-amber-600 font-semibold">{t.Late}</td>
                            <td className="px-5 py-3 text-sky-600 font-semibold">{t.Excused}</td>
                            <td className="px-5 py-3">
                              <div className="inline-flex items-center gap-2">
                                <div className="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                                  <div className="h-full bg-[#159D96]" style={{ width: `${t.rate}%` }} />
                                </div>
                                <span className="font-bold text-[#6B1D2F] dark:text-white text-xs w-9">{t.total ? `${t.rate}%` : '—'}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3 text-right">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded border ${
                                recCount
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
                                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900'
                              }`}>
                                {recCount ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                {recCount ? 'Marked' : 'Pending'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className={`${cardCls} overflow-hidden`}>
                <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 font-bold text-sm text-[#6B1D2F] dark:text-white">
                  Day Register · Class {selectedClass}-{selectedSection} · {fmtDay(selectedDate)}
                </div>
                {roster.length === 0 ? (
                  <p className="p-8 text-center text-sm text-[#687789] m-0">No students enrolled in this class/section.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F7F9FC] dark:bg-[#0B1A2C] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                        <tr><th className="px-5 py-3">Roll</th><th className="px-5 py-3">Student</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Remarks</th></tr>
                      </thead>
                      <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                        {regDayRows.map(({ student: s, rec }) => (
                          <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                            <td className="px-5 py-3 font-mono text-xs text-[#687789]">{s.rollNo}</td>
                            <td className="px-5 py-3">
                              <button
                                onClick={() => setSelectedStudentId(s.id)}
                                className="font-semibold text-[#6B1D2F] dark:text-white hover:text-[#159D96] flex items-center gap-1 cursor-pointer"
                              >
                                {s.name} <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </td>
                            <td className="px-5 py-3">
                              {rec ? (
                                <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${ATT_PILL[rec.status]}`}>{rec.status}</span>
                              ) : (
                                <span className="text-[11px] text-[#687789] italic">Not marked</span>
                              )}
                            </td>
                            <td className="px-5 py-3 text-xs text-[#687789] dark:text-slate-400">{rec?.remarks || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ---------------------------------------------------------------- Reports tab */}
      {subTab === 'reports' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className={`${cardCls} p-4 flex flex-wrap items-center gap-3`}>
            <div className="flex items-center gap-1 bg-[#F7F9FC] dark:bg-[#0B1A2C] rounded-lg p-1">
              {(['Day', 'Week', 'Month'] as ReportView[]).map(v => (
                <button key={v} onClick={() => setReportView(v)} className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors cursor-pointer ${reportView === v ? 'bg-[#159D96] text-white' : 'text-[#687789] hover:text-[#6B1D2F] dark:hover:text-white'}`}>
                  {v}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Class</label>
              <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className={inputCls}>
                {availableClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
              <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className={inputCls}>
                {sectionsFor(selectedClass).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {reportView === 'Month' ? (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[#687789]">Month</label>
                <input type="month" value={reportMonth} onChange={e => setReportMonth(e.target.value)} className={inputCls} />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[#687789]">{reportView === 'Week' ? 'Week of' : 'Date'}</label>
                <div className="relative">
                  <CalendarDays className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className={`${inputCls} pl-8`} />
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Period</label>
              <select value={period} onChange={e => setPeriod(e.target.value)} className={inputCls}>
                <option value="all">All</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(p => <option key={p} value={String(p)}>Period {p}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={downloadReport} className="flex items-center gap-1.5 px-3 py-2 bg-[#F7F9FC] hover:bg-slate-100 dark:bg-[#0B1A2C] dark:hover:bg-white/5 text-[#6B1D2F] dark:text-white border border-[#E3EAF0] dark:border-white/10 rounded-lg text-sm font-semibold cursor-pointer">
                <Download className="w-4 h-4" /> Download Report
              </button>
              <button onClick={printReportView} className="flex items-center gap-1.5 px-3 py-2 bg-[#F7F9FC] hover:bg-slate-100 dark:bg-[#0B1A2C] dark:hover:bg-white/5 text-[#6B1D2F] dark:text-white border border-[#E3EAF0] dark:border-white/10 rounded-lg text-sm font-semibold cursor-pointer">
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>

          {periodFiltered && (
            <div className="flex items-start gap-2 text-xs bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-300 rounded-lg p-3">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Showing <b>Period {periodNum}</b>
                {usingPeriodFallback ? ' — no period-tagged records exist for this day, so the full daily roll-call is shown.' : ' — filtered to period-specific records.'}
                {reportView !== 'Day' && inRange(reportView, true).length === 0 ? ' (No period-tagged records found; totals may be zero.)' : ''}
              </span>
            </div>
          )}

          {/* Day table */}
          {reportView === 'Day' && (
            <div className={`${cardCls} overflow-hidden`}>
              <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 font-bold text-sm text-[#6B1D2F] dark:text-white">
                Day Register · Class {selectedClass}-{selectedSection} · {selectedDate}
              </div>
              {dayRecordsToRender.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#687789] m-0">No attendance recorded for this class on {selectedDate}.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F7F9FC] dark:bg-[#0B1A2C] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                      <tr><th className="px-5 py-3">Roll</th><th className="px-5 py-3">Student</th><th className="px-5 py-3">Period</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Remarks</th></tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                      {dayRecordsToRender.map(r => (
                        <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                          <td className="px-5 py-3 font-mono text-xs">{students.find(s => s.id === r.studentId)?.rollNo ?? '—'}</td>
                          <td className="px-5 py-3">
                            <button onClick={() => setSelectedStudentId(r.studentId)} className="font-semibold text-[#6B1D2F] dark:text-white hover:text-[#159D96] flex items-center gap-1 cursor-pointer">
                              {r.studentName} <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                          <td className="px-5 py-3 text-[#687789]">{r.period ? `Period ${r.period}` : 'Full day'}</td>
                          <td className="px-5 py-3"><span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${ATT_PILL[r.status]}`}>{r.status}</span></td>
                          <td className="px-5 py-3 text-xs text-[#687789] dark:text-slate-400">{r.remarks || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Week / Month summary table */}
          {reportView !== 'Day' && (
            <div className={`${cardCls} overflow-hidden`}>
              <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 font-bold text-sm text-[#6B1D2F] dark:text-white">
                {reportView === 'Month' ? 'Monthly Report' : 'Weekly Summary'} · Class {selectedClass}-{selectedSection} · {rangeFor(reportView).label}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F9FC] dark:bg-[#0B1A2C] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                    <tr>
                      <th className="px-5 py-3">Roll</th><th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Present</th><th className="px-5 py-3">Absent</th>
                      <th className="px-5 py-3">Late</th><th className="px-5 py-3">Excused</th>
                      <th className="px-5 py-3">Sessions</th><th className="px-5 py-3 text-right">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                    {summaryRows.map(({ student: s, t }) => (
                      <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                        <td className="px-5 py-3 font-mono text-xs">{s.rollNo}</td>
                        <td className="px-5 py-3">
                          <button onClick={() => setSelectedStudentId(s.id)} className="font-semibold text-[#6B1D2F] dark:text-white hover:text-[#159D96] flex items-center gap-1 cursor-pointer">
                            {s.name} <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                        <td className="px-5 py-3 text-emerald-600 font-semibold">{t.Present}</td>
                        <td className="px-5 py-3 text-rose-600 font-semibold">{t.Absent}</td>
                        <td className="px-5 py-3 text-amber-600 font-semibold">{t.Late}</td>
                        <td className="px-5 py-3 text-sky-600 font-semibold">{t.Excused}</td>
                        <td className="px-5 py-3 text-[#687789]">{t.total}</td>
                        <td className="px-5 py-3 text-right">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${t.rate >= 90 ? ATT_PILL.Present : t.rate >= 75 ? ATT_PILL.Excused : t.rate > 0 ? ATT_PILL.Late : ATT_PILL.Absent}`}>{t.rate}%</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Class-wise summary */}
          <div className={`${cardCls} overflow-hidden`}>
            <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 flex items-center justify-between">
              <div className="font-bold text-sm text-[#6B1D2F] dark:text-white">Class-wise Attendance · {reportMonth}</div>
              <span className="text-[11px] text-[#687789]">Rates = (Present + Late) / sessions</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9FC] dark:bg-[#0B1A2C] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                  <tr><th className="px-5 py-3">Class</th><th className="px-5 py-3">Enrolled</th><th className="px-5 py-3">Present</th><th className="px-5 py-3">Absent</th><th className="px-5 py-3">Late</th><th className="px-5 py-3">Excused</th><th className="px-5 py-3 text-right">Attendance</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                  {classWiseRows.map(({ pair, t, enrolled }) => (
                    <tr key={`${pair.class}-${pair.section}`} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                      <td className="px-5 py-3">
                        <span className={`px-2 py-1 text-xs font-bold rounded border ${chipColor(pair.class, pair.section)}`}>Class {pair.class}-{pair.section}</span>
                      </td>
                      <td className="px-5 py-3 text-[#687789]">{enrolled}</td>
                      <td className="px-5 py-3 text-emerald-600 font-semibold">{t.Present}</td>
                      <td className="px-5 py-3 text-rose-600 font-semibold">{t.Absent}</td>
                      <td className="px-5 py-3 text-amber-600 font-semibold">{t.Late}</td>
                      <td className="px-5 py-3 text-sky-600 font-semibold">{t.Excused}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-24 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                            <div className="h-full bg-[#159D96]" style={{ width: `${t.rate}%` }} />
                          </div>
                          <span className="font-bold text-[#6B1D2F] dark:text-white text-xs w-10">{t.rate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- My Attendance tab */}
      {subTab === 'my' && isTeacher && (
        <div className="space-y-5">
          <div className={`${cardCls} p-4 flex flex-wrap items-center gap-3`}>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="date" value={myDate} onChange={e => setMyDate(e.target.value)} className={`${inputCls} pl-8`} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#687789]">Month summary</label>
              <input type="month" value={reportMonth} onChange={e => setReportMonth(e.target.value)} className={inputCls} />
            </div>
          </div>

          {/* Self-mark */}
          <div className={`${cardCls} p-5`}>
            <div className="flex items-center gap-2 mb-3">
              <UserCheck className="w-5 h-5 text-[#159D96]" />
              <h3 className="text-xl font-bold text-[#6B1D2F] dark:text-white m-0" style={{ fontSize: '16px' }}>Mark My Attendance</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              {STAFF_STATUSES.map(st => (
                <button key={st} onClick={() => setMyStatus(st)} className={`px-3 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${myStatus === st ? ACTIVE_STAFF_BTN[st] : INACTIVE_BTN}`}>
                  {st}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input type="text" value={myRemarks} onChange={e => setMyRemarks(e.target.value)} placeholder="Remarks (optional) — e.g. duty, half-day reason" className="flex-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10 rounded-lg focus:outline-hidden focus:border-[#159D96]" />
              <button onClick={saveMyAttendance} className="flex items-center justify-center gap-2 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold cursor-pointer">
                <Save className="w-4 h-4" /> Save My Attendance
              </button>
            </div>
            <p className="text-xs text-[#687789] dark:text-slate-400 mt-3 m-0">Department: <b className="text-[#6B1D2F] dark:text-white">{department}</b> · Staff ID: <span className="font-mono">{teacherStaffId}</span></p>
          </div>

          {/* Monthly self summary */}
          <div className={`${cardCls} p-5`}>
            <h3 className="text-xl font-bold text-[#6B1D2F] dark:text-white m-0" style={{ fontSize: '16px' }}>My Attendance · {reportMonth}</h3>
            <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">{myMonthRecords.length} days recorded</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
              <div className="p-4 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10">
                <div className="text-[11px] font-semibold text-[#687789] uppercase">Overall</div>
                <div className="text-2xl font-bold text-[#159D96] mt-1">{myMonthRate}%</div>
              </div>
              {myMonthTally.map(x => (
                <div key={x.status} className="p-4 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10">
                  <div className="text-[11px] font-semibold text-[#687789] uppercase">{x.status}</div>
                  <div className="text-2xl font-bold text-[#6B1D2F] dark:text-white mt-1">{x.count}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 overflow-hidden rounded-lg border border-[#E3EAF0] dark:border-white/10">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9FC] dark:bg-[#0B1A2C] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                  <tr><th className="px-4 py-2.5">Date</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5">Remarks</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                  {myMonthRecords.length === 0 ? (
                    <tr><td colSpan={3} className="px-4 py-6 text-center text-[#687789] text-sm">No attendance recorded for you in {reportMonth}.</td></tr>
                  ) : myMonthRecords.slice().sort((a, b) => b.date.localeCompare(a.date)).map(r => (
                    <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                      <td className="px-4 py-2.5 font-mono text-xs">{r.date}</td>
                      <td className="px-4 py-2.5"><span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${STAFF_PILL[r.status]}`}>{r.status}</span></td>
                      <td className="px-4 py-2.5 text-xs text-[#687789] dark:text-slate-400">{r.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- Individual student modal */}
      {student && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setSelectedStudentId(null)}>
          <div className="bg-white dark:bg-[#1A1114] rounded-xl shadow-xl w-full max-w-lg border border-[#E3EAF0] dark:border-white/10 overflow-hidden max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0B1A2C] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-[#6B1D2F] dark:text-white m-0">{student.name}</h3>
                <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">Class {student.class}-{student.section} · Roll {student.rollNo} · {student.admissionNo}</p>
              </div>
              <button onClick={() => setSelectedStudentId(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-[#E3EAF0] dark:border-white/10">
              <div className="text-center p-2 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C]">
                <div className="text-lg font-bold text-[#159D96]">{studentTally.rate}%</div>
                <div className="text-[10px] text-[#687789] uppercase">Attendance</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C]">
                <div className="text-lg font-bold text-emerald-600">{studentTally.Present}</div>
                <div className="text-[10px] text-[#687789] uppercase">Present</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C]">
                <div className="text-lg font-bold text-rose-600">{studentTally.Absent}</div>
                <div className="text-[10px] text-[#687789] uppercase">Absent</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C]">
                <div className="text-lg font-bold text-amber-600">{studentTally.Late}</div>
                <div className="text-[10px] text-[#687789] uppercase">Late / Excl.</div>
              </div>
            </div>

            <div className="p-5 overflow-y-auto">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-[#159D96]" />
                <span className="text-sm font-bold text-[#6B1D2F] dark:text-white">Day-by-day History</span>
              </div>
              {studentRecords.length === 0 ? (
                <p className="text-sm text-[#687789] m-0">No attendance history found for this student.</p>
              ) : (
                <div className="divide-y divide-[#E3EAF0] dark:divide-white/5 rounded-lg border border-[#E3EAF0] dark:border-white/10">
                  {studentRecords.map(r => (
                    <div key={r.id} className="flex items-center justify-between px-4 py-2.5">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-mono text-xs text-[#687789]">{r.date}</span>
                        {r.period && <span className="text-[10px] text-[#159D96] font-semibold">P{r.period}</span>}
                        {r.remarks && <span className="text-[11px] text-[#687789] dark:text-slate-400">· {r.remarks}</span>}
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${ATT_PILL[r.status]}`}>{r.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {detailSubject && teacherRef && (
        <SubjectDetailsModal
          teacherName={teacherRef.name}
          employeeId={teacherRef.employeeId}
          assignment={detailSubject}
          onClose={() => setDetailSubject(null)}
        />
      )}
    </div>
  );
};
