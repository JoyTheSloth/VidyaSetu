import React, { useMemo, useState } from 'react';
import { X, Users, TrendingUp, UserX, Award, Download, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadCSV } from '../../utils/download';

export interface SubjectAssignment {
  class: string;
  section: string;
  subject: string;
}

interface SubjectDetailsModalProps {
  teacherName: string;
  employeeId?: string;
  assignment: SubjectAssignment;
  onClose: () => void;
}

const CBSE_CUTOFF = 75;

type Tab = 'performance' | 'attendance';

export const SubjectDetailsModal: React.FC<SubjectDetailsModalProps> = ({
  teacherName,
  employeeId,
  assignment,
  onClose,
}) => {
  const { students, attendance, results, exams, showToast } = useApp();
  const { class: classNo, section, subject } = assignment;
  const [tab, setTab] = useState<Tab>('performance');

  const roster = useMemo(
    () =>
      students
        .filter(s => s.class === classNo && s.section === section && s.status === 'Active')
        .sort((a, b) => a.rollNo - b.rollNo),
    [students, classNo, section]
  );

  const attendanceRows = useMemo(
    () =>
      roster.map(s => {
        const recs = attendance.filter(a => a.studentId === s.id);
        const attended = recs.filter(a => a.status === 'Present' || a.status === 'Late').length;
        return {
          student: s,
          sessions: recs.length,
          attended,
          rate: recs.length ? Math.round((attended / recs.length) * 100) : null,
        };
      }),
    [roster, attendance]
  );

  const attendees = attendanceRows.filter(r => r.rate !== null && r.rate >= CBSE_CUTOFF);
  const nonAttendees = attendanceRows.filter(r => r.rate !== null && r.rate < CBSE_CUTOFF);
  const unmarked = attendanceRows.filter(r => r.rate === null);
  const avgAttendance = attendanceRows.length
    ? Math.round(attendanceRows.reduce((n, r) => n + (r.rate ?? 0), 0) / attendanceRows.length)
    : 0;

  /* Published exams that actually carry marks for this subject and class */
  const ownsRow = (r: { studentId: string; studentName: string }) =>
    roster.some(s => s.id === r.studentId || s.name === r.studentName);

  const subjectExams = useMemo(
    () =>
      exams
        .filter(
          e =>
            e.status === 'Published' &&
            results.some(r => r.examId === e.id && r.subject === subject && r.isPublished && ownsRow(r))
        )
        .sort((a, b) => String(a.startDate || '').localeCompare(String(b.startDate || ''))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exams, results, subject, roster]
  );

  const marksFor = (studentId: string, studentName: string, examId: string) =>
    results.find(
      r =>
        r.examId === examId &&
        r.subject === subject &&
        r.isPublished &&
        (r.studentId === studentId || r.studentName === studentName)
    );

  const scoreCells = subjectExams.flatMap(exam =>
    roster
      .map(s => marksFor(s.id, s.name, exam.id))
      .filter((r): r is NonNullable<typeof r> => !!r)
      .map(r => (r.maxMarks > 0 ? (r.marksObtained / r.maxMarks) * 100 : 0))
  );
  const avgScore = scoreCells.length
    ? Math.round((scoreCells.reduce((n, v) => n + v, 0) / scoreCells.length) * 10) / 10
    : null;

  const studentSummaries = roster.map(s => {
    const marks = subjectExams
      .map(exam => marksFor(s.id, s.name, exam.id))
      .filter((r): r is NonNullable<typeof r> => !!r);
    const pcts = marks.map(m => (m.maxMarks > 0 ? (m.marksObtained / m.maxMarks) * 100 : 0));
    return {
      student: s,
      marks,
      best: pcts.length ? Math.round(Math.max(...pcts) * 10) / 10 : null,
      average: pcts.length ? Math.round((pcts.reduce((n, v) => n + v, 0) / pcts.length) * 10) / 10 : null,
    };
  });

  const ranked = [...studentSummaries]
    .filter(r => r.average !== null)
    .sort((a, b) => (b.average ?? 0) - (a.average ?? 0));
  const topper = ranked[0];
  const atRiskScores = ranked.filter(r => (r.average ?? 0) < 40);

  const handleExport = () => {
    if (roster.length === 0) {
      showToast('No enrolled students in this class yet.', 'error');
      return;
    }
    const rows: (string | number | undefined | null)[][] = [
      ['Subject', subject],
      ['Class', `${classNo}-${section}`],
      ['Teacher', teacherName],
      [],
      ['Roll No', 'Student', 'Attendance %', ...subjectExams.map(e => `${e.name} (${e.term})`), 'Best %', 'Average %'],
      ...roster.map(s => {
        const summary = studentSummaries.find(x => x.student.id === s.id)!;
        const att = attendanceRows.find(x => x.student.id === s.id);
        return [
          s.rollNo,
          s.name,
          att?.rate ?? '—',
          ...subjectExams.map(exam => {
            const m = marksFor(s.id, s.name, exam.id);
            return m ? `${m.marksObtained}/${m.maxMarks}` : '—';
          }),
          summary.best ?? '—',
          summary.average ?? '—',
        ];
      }),
    ];
    downloadCSV(`subject_${subject.replace(/\s+/g, '_')}_class_${classNo}-${section}.csv`, rows);
    showToast('Subject performance sheet exported as CSV', 'success');
  };

  const pillCls = (rate: number | null) =>
    rate === null
      ? 'text-slate-400 border-slate-200 dark:border-white/10'
      : rate >= CBSE_CUTOFF
        ? 'text-emerald-700 border-emerald-200 bg-emerald-50 dark:text-emerald-300 dark:border-emerald-900 dark:bg-emerald-950/40'
        : 'text-rose-700 border-rose-200 bg-rose-50 dark:text-rose-300 dark:border-rose-900 dark:bg-rose-950/40';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Subject details for ${subject}, Class ${classNo}-${section}`}
    >
      <div
        className="bg-white dark:bg-[#121F2F] rounded-2xl shadow-xl w-full max-w-3xl border border-[#E3EAF0] dark:border-white/10 my-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0E1A29] rounded-t-2xl flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-base text-[#17324D] dark:text-white m-0">{subject}</h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded border bg-[#159D96]/10 text-[#11847e] border-[#159D96]/30 dark:text-teal-300">
                Class {classNo}-{section}
              </span>
            </div>
            <p className="text-xs text-[#687789] dark:text-slate-400 mt-1 m-0">
              {teacherName}
              {employeeId ? ` · ${employeeId}` : ''} · {roster.length} students enrolled
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-5">
          {[
            { l: 'Students', v: roster.length, icon: <Users className="w-4 h-4" />, c: 'text-[#17324D] dark:text-white' },
            {
              l: 'Avg Attendance',
              v: attendanceRows.some(r => r.rate !== null) ? `${avgAttendance}%` : '—',
              icon: <Calendar className="w-4 h-4" />,
              c: avgAttendance >= CBSE_CUTOFF ? 'text-emerald-600' : 'text-rose-600',
            },
            {
              l: 'Avg Score',
              v: avgScore !== null ? `${avgScore}%` : '—',
              icon: <Award className="w-4 h-4" />,
              c: 'text-[#159D96]',
            },
            {
              l: 'Below 75% Attendance',
              v: nonAttendees.length,
              icon: <UserX className="w-4 h-4" />,
              c: nonAttendees.length ? 'text-amber-600' : 'text-[#17324D] dark:text-white',
            },
          ].map(x => (
            <div key={x.l} className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[#0E1A29] border border-[#E3EAF0] dark:border-white/10">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#687789] dark:text-slate-400">
                {x.icon}
                <span className="truncate">{x.l}</span>
              </div>
              <div className={`text-xl font-bold mt-1.5 ${x.c}`}>{x.v}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="px-5 flex items-center gap-1 border-b border-[#E3EAF0] dark:border-white/10">
          {(
            [
              { key: 'performance' as Tab, label: 'Student Performance', icon: <TrendingUp className="w-4 h-4" /> },
              { key: 'attendance' as Tab, label: 'Attendees & Non-attendees', icon: <Users className="w-4 h-4" /> },
            ]
          ).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 -mb-px text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                tab === t.key
                  ? 'text-[#159D96] border-[#159D96]'
                  : 'text-[#687789] border-transparent hover:text-[#17324D] dark:hover:text-white'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="p-5 space-y-4">
          {tab === 'performance' && (
            <>
              {subjectExams.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-[#E3EAF0] dark:border-white/10">
                  <Award className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-bold text-[#17324D] dark:text-white mt-2 mb-1">
                    No published marks for {subject} yet
                  </p>
                  <p className="text-xs text-[#687789] dark:text-slate-400 m-0">
                    Marks appear here once the examination is published from Examinations &amp; Results.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="text-[#687789] dark:text-slate-400">
                      Exams: <b className="text-[#17324D] dark:text-white">{subjectExams.map(e => e.name).join(', ')}</b>
                    </span>
                    {topper && (
                      <span className="text-[#687789] dark:text-slate-400">
                        Top: <b className="text-emerald-600">{topper.student.name}</b> ({topper.average}%)
                      </span>
                    )}
                    {atRiskScores.length > 0 && (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        {atRiskScores.length} student{atRiskScores.length > 1 ? 's' : ''} below 40%
                      </span>
                    )}
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-[#E3EAF0] dark:border-white/10">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F7F9FC] dark:bg-[#0E1A29] text-xs font-semibold text-[#687789] uppercase border-b border-[#E3EAF0] dark:border-white/10">
                        <tr>
                          <th className="px-4 py-2.5">Roll</th>
                          <th className="px-4 py-2.5">Student</th>
                          {subjectExams.map(e => (
                            <th key={e.id} className="px-4 py-2.5">{e.term}</th>
                          ))}
                          <th className="px-4 py-2.5 text-right">Best</th>
                          <th className="px-4 py-2.5 text-right">Average</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/5">
                        {studentSummaries.map(({ student, marks, best, average }) => (
                          <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                            <td className="px-4 py-2.5 font-mono text-xs text-[#687789]">{student.rollNo}</td>
                            <td className="px-4 py-2.5 font-semibold text-[#17324D] dark:text-white">{student.name}</td>
                            {subjectExams.map(exam => {
                              const m = marks.find(x => x.examId === exam.id);
                              return (
                                <td key={exam.id} className="px-4 py-2.5">
                                  {m ? (
                                    <span className="font-mono text-xs">
                                      {m.marksObtained}/{m.maxMarks}
                                      <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900">
                                        {m.grade}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-xs text-[#687789]">—</span>
                                  )}
                                </td>
                              );
                            })}
                            <td className="px-4 py-2.5 text-right font-mono text-xs text-[#17324D] dark:text-white">{best ?? '—'}</td>
                            <td className="px-4 py-2.5 text-right">
                              {average === null ? (
                                <span className="text-xs text-[#687789]">No marks</span>
                              ) : (
                                <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                                  average >= 75 ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
                                    : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900'
                                }`}>
                                  {average}%
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          )}

          {tab === 'attendance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#E3EAF0] dark:border-white/10 overflow-hidden">
                  <div className="px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 border-b border-[#E3EAF0] dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                      Regular Attendees
                    </span>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">{attendees.length}</span>
                  </div>
                  <div className="divide-y divide-[#E3EAF0] dark:divide-white/5 max-h-64 overflow-y-auto">
                    {attendees.length === 0 ? (
                      <p className="p-4 text-xs text-[#687789] m-0">No student is at {CBSE_CUTOFF}% or above yet.</p>
                    ) : (
                      attendees.map(r => (
                        <div key={r.student.id} className="px-4 py-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#17324D] dark:text-white truncate">
                            {r.student.rollNo}. {r.student.name}
                          </span>
                          <span className={`shrink-0 px-2 py-0.5 text-[10px] font-bold rounded border ${pillCls(r.rate)}`}>
                            {r.rate}% · {r.attended}/{r.sessions}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E3EAF0] dark:border-white/10 overflow-hidden">
                  <div className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 border-b border-[#E3EAF0] dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
                      Below {CBSE_CUTOFF}% — Shortage
                    </span>
                    <span className="text-xs font-bold text-rose-700 dark:text-rose-300">{nonAttendees.length}</span>
                  </div>
                  <div className="divide-y divide-[#E3EAF0] dark:divide-white/5 max-h-64 overflow-y-auto">
                    {nonAttendees.length === 0 ? (
                      <p className="p-4 text-xs text-[#687789] m-0">The whole class is above the CBSE cutoff.</p>
                    ) : (
                      nonAttendees.map(r => (
                        <div key={r.student.id} className="px-4 py-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#17324D] dark:text-white truncate">
                            {r.student.rollNo}. {r.student.name}
                          </span>
                          <span className={`shrink-0 px-2 py-0.5 text-[10px] font-bold rounded border ${pillCls(r.rate)}`}>
                            {r.rate}% · {r.sessions - r.attended} absent
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#687789] dark:text-slate-400 m-0">
                Attendance is recorded per class period; {CBSE_CUTOFF}% is the CBSE eligibility cutoff for board exams.
                {unmarked.length > 0 && ` ${unmarked.length} student${unmarked.length > 1 ? 's have' : ' has'} no attendance recorded yet.`}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 flex items-center justify-end gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#F7F9FC] hover:bg-slate-100 dark:bg-[#0E1A29] dark:hover:bg-white/10 text-[#17324D] dark:text-white border border-[#E3EAF0] dark:border-white/10 rounded-lg text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
