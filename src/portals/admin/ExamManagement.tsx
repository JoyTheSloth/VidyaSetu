import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Search, CalendarPlus, X, PencilLine, Save, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadCSV } from '../../utils/download';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { Exam, ExamResult, Role } from '../../types';

interface Props {
  role?: Role;
}

// Same CBSE 9-point scale used on the student report card.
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
const PASS_PCT = 33;

export const ExamManagement: React.FC<Props> = ({ role = 'ADMIN' }) => {
  const { exams, results, publishExam, addExam, updateExam, deleteExam, saveMarks, school, students, timetable, teachers, currentUser, showToast } = useApp();
  const isTeacher = role === 'TEACHER' || currentUser.role === 'TEACHER';

  // Subjects this teacher owns (from their profile)
  const teacherSubjects = (currentUser.details?.subjects || []).map(s => s.toLowerCase());

  // A teacher may enter marks only for their assigned (class, section, subject) triples.
  const teacherAssignments = useMemo(
    () => teachers.find(t => t.name === currentUser.name)?.classesAssigned ?? [],
    [teachers, currentUser.name]
  );

  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id || 'ex_01');
  const [search, setSearch] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [pendingDeleteExam, setPendingDeleteExam] = useState<{ id: string; name: string } | null>(null);
  const [form, setForm] = useState({
    name: '',
    term: 'Term 1',
    academicYear: school.academicYear,
    startDate: '',
    endDate: '',
    status: 'Scheduled' as Exam['status'],
  });

  // ---- Marks entry (admin) ----
  const [isMarksOpen, setIsMarksOpen] = useState(false);
  const [marksClass, setMarksClass] = useState('10');
  const [marksSection, setMarksSection] = useState('A');
  const [marksSubject, setMarksSubject] = useState('Mathematics');
  const [maxMarks, setMaxMarks] = useState(100);
  const [marksInput, setMarksInput] = useState<Record<string, string>>({});

  const marksClassOptions = useMemo(
    () => Array.from(new Set(students.map(s => s.class))).sort((a, b) => Number(a) - Number(b) || a.localeCompare(b)),
    [students]
  );
  const marksSections = useMemo(
    () => Array.from(new Set(students.filter(s => s.class === marksClass).map(s => s.section))).sort(),
    [students, marksClass]
  );
  const marksSubjectOptions = useMemo(() => {
    const set = new Set<string>();
    timetable.forEach(t => set.add(t.subject));
    results.forEach(r => set.add(r.subject));
    teachers.forEach(t => t.classesAssigned.forEach(c => set.add(c.subject)));
    return Array.from(set).sort();
  }, [timetable, results, teachers]);

  const marksRoster = useMemo(
    () => students.filter(s => s.class === marksClass && s.section === marksSection && s.status === 'Active').sort((a, b) => a.rollNo - b.rollNo),
    [students, marksClass, marksSection]
  );

  // Keep section valid when class changes
  useEffect(() => {
    if (!marksSections.includes(marksSection)) setMarksSection(marksSections[0] ?? 'A');
  }, [marksSections, marksSection]);

  // Prefill inputs from any existing marks for this exam + subject
  useEffect(() => {
    if (!isMarksOpen) return;
    const map: Record<string, string> = {};
    marksRoster.forEach(s => {
      const existing = results.find(r =>
        r.examId === selectedExamId && r.subject === marksSubject &&
        (r.studentId === s.id || r.studentName === s.name)
      );
      map[s.id] = existing ? String(existing.marksObtained) : '';
    });
    setMarksInput(map);
  }, [isMarksOpen, marksRoster, marksSubject, selectedExamId, results]);

  const selectedExam = exams.find(e => e.id === selectedExamId);

  // Teacher sees only their own subjects' results; admin sees all
  const scopedResults = results.filter(r => {
    if (r.examId !== selectedExamId) return false;
    if (isTeacher) return teacherSubjects.includes(r.subject.toLowerCase());
    return true;
  });

  const examResults = scopedResults.filter(r =>
    r.studentName.toLowerCase().includes(search.toLowerCase()) ||
    r.subject.toLowerCase().includes(search.toLowerCase())
  );

  const handlePublish = () => {
    publishExam(selectedExamId);
    showToast(`Results for ${selectedExam?.name} published to students`, 'success');
  };

  const handleDownload = () => {
    if (examResults.length === 0) {
      showToast('No records to export', 'error');
      return;
    }
    const rows: (string | number)[][] = [
      ['Student Name', 'Class', 'Subject', 'Score', 'Max Marks', 'Grade', 'Visibility'],
      ...examResults.map(r => [
        r.studentName, `Class ${r.class}`, r.subject, r.marksObtained, r.maxMarks, r.grade,
        r.isPublished ? 'Published' : 'Draft'
      ]),
    ];
    downloadCSV(`${selectedExam?.name.replace(/\s+/g, '_')}_marks.csv`, rows);
    showToast('Marks roster exported', 'success');
  };

  const openCreate = () => {
    setEditingExamId(null);
    setForm({
      name: '',
      term: 'Term 1',
      academicYear: school.academicYear,
      startDate: '',
      endDate: '',
      status: 'Scheduled',
    });
    setIsCreateOpen(true);
  };

  const openEdit = (exam: Exam) => {
    setEditingExamId(exam.id);
    setSelectedExamId(exam.id);
    setForm({
      name: exam.name,
      term: exam.term,
      academicYear: exam.academicYear,
      startDate: exam.startDate,
      endDate: exam.endDate,
      status: exam.status,
    });
    setIsCreateOpen(true);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { showToast('Enter an examination name', 'error'); return; }
    if (!form.startDate || !form.endDate) { showToast('Set the start and end dates', 'error'); return; }
    if (form.endDate < form.startDate) { showToast('End date cannot be before start date', 'error'); return; }

    const schedule = {
      name: form.name.trim(),
      term: form.term.trim() || 'Term',
      academicYear: form.academicYear.trim() || school.academicYear,
      startDate: form.startDate,
      endDate: form.endDate,
    };

    if (editingExamId) {
      // Editing never changes publish state — that stays under "Publish Results".
      updateExam(editingExamId, schedule);
      setIsCreateOpen(false);
      setEditingExamId(null);
      showToast(`Exam schedule "${schedule.name}" updated`, 'success');
      return;
    }

    const newId = addExam({ ...schedule, status: form.status });
    setSelectedExamId(newId);
    setIsCreateOpen(false);
    showToast(`Exam schedule "${schedule.name}" created`, 'success');
  };

  const handleConfirmDeleteExam = () => {
    if (!pendingDeleteExam) return;
    const { id, name } = pendingDeleteExam;
    deleteExam(id);
    if (selectedExamId === id) {
      const remaining = exams.filter(e => e.id !== id);
      setSelectedExamId(remaining[0]?.id ?? '');
    }
    setPendingDeleteExam(null);
    showToast(`Exam schedule "${name}" removed`, 'success');
  };

  const openMarks = () => {
    if (isTeacher && teacherAssignments.length > 0) {
      const a = teacherAssignments[0];
      setMarksClass(a.class);
      setMarksSection(a.section);
      setMarksSubject(a.subject);
    } else {
      const cls = marksClassOptions.includes('10') ? '10' : (marksClassOptions[0] ?? '10');
      const sec = Array.from(new Set(students.filter(s => s.class === cls).map(s => s.section))).sort()[0] ?? 'A';
      setMarksClass(cls);
      setMarksSection(sec);
      setMarksSubject(marksSubjectOptions.includes('Mathematics') ? 'Mathematics' : (marksSubjectOptions[0] ?? 'Mathematics'));
    }
    setMaxMarks(100);
    setIsMarksOpen(true);
  };

  // Teachers switch between their assigned subjects with a single picker.
  const applyAssignment = (key: string) => {
    const [c, sec, sub] = key.split('|');
    if (c === undefined || sec === undefined || sub === undefined) return;
    setMarksClass(c);
    setMarksSection(sec);
    setMarksSubject(sub);
  };

  const handleSaveMarks = () => {
    if (!selectedExam) return;
    if (marksRoster.length === 0) { showToast('No students in this class/section', 'error'); return; }
    if (maxMarks <= 0) { showToast('Maximum marks must be greater than zero', 'error'); return; }

    const published = selectedExam.status === 'Published';
    const records: Array<Omit<ExamResult, 'id'>> = [];
    let skipped = 0;
    marksRoster.forEach(s => {
      const raw = marksInput[s.id];
      if (raw === undefined || raw.trim() === '') { skipped++; return; }
      const val = Number(raw);
      if (!Number.isFinite(val) || val < 0 || val > maxMarks) { skipped++; return; }
      const pct = (val / maxMarks) * 100;
      records.push({
        examId: selectedExamId,
        studentId: s.id,
        studentName: s.name,
        class: s.class,
        subject: marksSubject,
        maxMarks,
        marksObtained: val,
        grade: gradeFromPercent(pct),
        isPublished: published,
      });
    });

    if (records.length === 0) { showToast('Enter at least one valid mark (0 to max) before saving', 'error'); return; }
    saveMarks(records);
    setIsMarksOpen(false);
    showToast(
      `${records.length} ${marksSubject} mark${records.length > 1 ? 's' : ''} saved for Class ${marksClass}-${marksSection}` +
      (published ? ' (published to students)' : '') +
      (skipped ? ` · ${skipped} left blank/invalid` : ''),
      'success'
    );
  };

  const enteredCount = marksRoster.filter(s => {
    const raw = marksInput[s.id];
    if (raw === undefined || raw.trim() === '') return false;
    const v = Number(raw);
    return Number.isFinite(v) && v >= 0 && v <= maxMarks;
  }).length;

  const inputCls = 'w-full px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0E1A29] dark:text-slate-100 rounded-lg focus:outline-hidden focus:border-[#159D96]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#6B1D2F] dark:text-slate-100 m-0">
            {isTeacher ? 'My Subject Results' : 'Examinations & Marksheet Approval'}
          </h2>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">
            {isTeacher
              ? `Marks roster scoped to your assigned subjects: ${currentUser.details?.subjects?.join(', ') || '—'}`
              : 'Control grade publishing visibility for students & review performance'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openMarks}
            disabled={isTeacher && teacherAssignments.length === 0}
            className="flex items-center gap-2 px-3.5 py-2 bg-[#6B1D2F] hover:bg-[#0f2438] dark:bg-[#159D96] dark:hover:bg-[#11847e] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <PencilLine className="w-4 h-4" />
            Enter Marks
          </button>
          {!isTeacher && (
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-3.5 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              Schedule Exam
            </button>
          )}
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-[#1A1114] border border-[#E3EAF0] dark:border-white/10 text-[#6B1D2F] dark:text-slate-200 rounded-lg text-sm font-semibold hover:border-teal-300 transition-colors cursor-pointer"
          >
            <Download />
            Export
          </button>
          {!isTeacher && selectedExam?.status !== 'Published' ? (
            <button
              onClick={handlePublish}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Publish Results to Students
            </button>
          ) : !isTeacher ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Results Published &amp; Visible to Students
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-lg text-xs font-semibold">
              <PencilLine className="w-3.5 h-3.5" />
              {teacherAssignments.length > 0 ? 'Editing your assigned subjects' : 'No subject assigned'}
            </div>
          )}
        </div>
      </div>

      {/* Exam Selector Tabs */}
      <div className="flex gap-3 border-b border-[#E3EAF0] dark:border-white/10 pb-2 overflow-x-auto">
        {exams.map((exam) => {
          const active = selectedExamId === exam.id;
          return (
            <div
              key={exam.id}
              className={`flex items-center gap-1 rounded-lg px-1 py-1 whitespace-nowrap transition-all shrink-0 ${
                active ? 'bg-[#6B1D2F] shadow-xs' : 'hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <button
                onClick={() => setSelectedExamId(exam.id)}
                className={`px-3 py-1 text-sm font-semibold cursor-pointer ${
                  active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {exam.name} ({exam.term})
              </button>
              {!isTeacher && (
                <div className="flex items-center gap-0.5">
                  <button
                    title="Edit schedule"
                    onClick={() => openEdit(exam)}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      active ? 'text-white/80 hover:text-white hover:bg-white/15' : 'text-slate-400 hover:text-teal-600 hover:bg-teal-50'
                    }`}
                  >
                    <PencilLine className="w-3.5 h-3.5" />
                  </button>
                  <button
                    title="Delete schedule"
                    onClick={() => setPendingDeleteExam({ id: exam.id, name: exam.name })}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      active ? 'text-white/80 hover:text-white hover:bg-white/15' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students or subjects…"
          className="w-full max-w-xs pl-9 pr-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#1A1114] dark:text-slate-100 rounded-lg focus:outline-hidden focus:border-[#159D96]"
        />
      </div>

      {/* Marks Table */}
      <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-white/5 flex justify-between items-center">
          <span className="text-xs font-bold text-[#6B1D2F] dark:text-slate-100 uppercase tracking-wider">
            Consolidated Marks Roster
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Status: <strong>{selectedExam?.status}</strong>
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F9FC] dark:bg-white/5 text-xs font-semibold text-[#687789] dark:text-slate-400 uppercase border-b border-[#E3EAF0] dark:border-white/10">
              <tr>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3">Class</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Max Marks</th>
                <th className="px-5 py-3">Grade</th>
                {!isTeacher && <th className="px-5 py-3">Visibility</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/10">
              {examResults.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-[#6B1D2F] dark:text-slate-100">{r.studentName}</td>
                  <td className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-300">Class {r.class}</td>
                  <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200">{r.subject}</td>
                  <td className="px-5 py-3.5 font-bold text-teal-600">{r.marksObtained}</td>
                  <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{r.maxMarks}</td>
                  <td className="px-5 py-3.5 font-bold text-xs text-slate-700 dark:text-slate-200">{r.grade}</td>
                  {!isTeacher && (
                    <td className="px-5 py-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                        r.isPublished
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {r.isPublished ? 'Published to Student' : 'Draft Only'}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
              {examResults.length === 0 && (
                <tr>
                  <td colSpan={isTeacher ? 6 : 7} className="px-5 py-10 text-center text-slate-400 text-sm">
                    {isTeacher ? 'No results recorded for your subjects in this exam.' : 'No results found for this examination.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Exam Schedule Modal (admin only) */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#1A1114] rounded-xl shadow-xl w-full max-w-md border border-[#E3EAF0] dark:border-white/10 overflow-hidden my-auto">
            <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0E1A29] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#6B1D2F] dark:text-white m-0">
                {editingExamId ? 'Edit Examination Schedule' : 'Schedule an Examination'}
              </h3>
              <button onClick={() => { setIsCreateOpen(false); setEditingExamId(null); }} className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveExam} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Examination Name *</label>
                <input
                  autoFocus
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Pre-Board Examination Phase 2"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Term</label>
                  <select
                    value={form.term}
                    onChange={e => setForm({ ...form, term: e.target.value })}
                    className={inputCls}
                  >
                    {['Unit Test 1', 'Unit Test 2', 'Mid-Term', 'Term 1', 'Term 2', 'Pre-Board', 'Final / Annual'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={form.academicYear}
                    onChange={e => setForm({ ...form, academicYear: e.target.value })}
                    placeholder="2026-2027"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">End Date *</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {!editingExamId && (
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Initial Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value as Exam['status'] })}
                    className={inputCls}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
                  <p className="text-[11px] text-[#687789] dark:text-slate-400 mt-1.5 m-0">
                    Marks can be entered against this exam right away. Use <b>Publish Results</b> on the roster once grading is complete.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E3EAF0] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => { setIsCreateOpen(false); setEditingExamId(null); }}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg cursor-pointer"
                >
                  {editingExamId ? <Save className="w-4 h-4" /> : <CalendarPlus className="w-4 h-4" />}
                  {editingExamId ? 'Save Changes' : 'Create Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enter / Edit Marks Modal (admin: any scope · teacher: own assignments) */}
      {isMarksOpen && selectedExam && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#1A1114] rounded-2xl shadow-xl w-full max-w-2xl border border-[#E3EAF0] dark:border-white/10 overflow-hidden my-auto">
            <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0E1A29] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-bold text-base text-[#6B1D2F] dark:text-white m-0 truncate">Enter Marks · {selectedExam.name}</h3>
                <p className="text-xs text-[#687789] dark:text-slate-400 mt-1 m-0">
                  {selectedExam.term} · {selectedExam.academicYear} ·{' '}
                  <span className={selectedExam.status === 'Published' ? 'text-emerald-600 font-semibold' : 'font-semibold'}>
                    {selectedExam.status}
                  </span>
                  {selectedExam.status === 'Published' ? ' — saves are visible to students immediately' : ' — stays a draft until you publish'}
                </p>
              </div>
              <button onClick={() => setIsMarksOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer shrink-0" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scope controls */}
            <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-[#E3EAF0] dark:border-white/10">
              {isTeacher ? (
                <>
                  <div className="col-span-2 sm:col-span-3">
                    <label className="text-[11px] font-semibold text-[#243447] dark:text-slate-100 block mb-1">My Assigned Subject</label>
                    <select
                      value={`${marksClass}|${marksSection}|${marksSubject}`}
                      onChange={e => applyAssignment(e.target.value)}
                      className={inputCls}
                    >
                      {teacherAssignments.map((a, i) => (
                        <option key={i} value={`${a.class}|${a.section}|${a.subject}`}>
                          Class {a.class}-{a.section} · {a.subject}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#243447] dark:text-slate-100 block mb-1">Max Marks</label>
                    <input
                      type="number" min={1} step={1}
                      value={maxMarks}
                      onChange={e => setMaxMarks(Math.max(1, Number(e.target.value) || 1))}
                      className={inputCls}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-[#243447] dark:text-slate-100 block mb-1">Class</label>
                    <select value={marksClass} onChange={e => setMarksClass(e.target.value)} className={inputCls}>
                      {marksClassOptions.map(c => <option key={c} value={c}>Class {c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#243447] dark:text-slate-100 block mb-1">Section</label>
                    <select value={marksSection} onChange={e => setMarksSection(e.target.value)} className={inputCls}>
                      {marksSections.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#243447] dark:text-slate-100 block mb-1">Subject</label>
                    <select value={marksSubject} onChange={e => setMarksSubject(e.target.value)} className={inputCls}>
                      {marksSubjectOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#243447] dark:text-slate-100 block mb-1">Max Marks</label>
                    <input
                      type="number" min={1} step={1}
                      value={maxMarks}
                      onChange={e => setMaxMarks(Math.max(1, Number(e.target.value) || 1))}
                      className={inputCls}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="px-5 pt-3 flex items-center justify-between text-xs">
              <span className="text-[#687789] dark:text-slate-400">
                <b className="text-[#6B1D2F] dark:text-white">{marksSubject}</b> · Class {marksClass}-{marksSection} · {marksRoster.length} students
              </span>
              <span className="font-semibold text-[#159D96]">{enteredCount}/{marksRoster.length} entered</span>
            </div>

            {/* Student marks list */}
            <div className="p-5 max-h-[46vh] overflow-y-auto">
              {marksRoster.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#687789] m-0">No active students in Class {marksClass}-{marksSection}.</p>
              ) : (
                <div className="space-y-2">
                  {marksRoster.map(s => {
                    const raw = marksInput[s.id] ?? '';
                    const num = raw.trim() === '' ? null : Number(raw);
                    const valid = num !== null && Number.isFinite(num) && num >= 0 && num <= maxMarks;
                    const pct = valid ? (num! / maxMarks) * 100 : null;
                    const grade = pct !== null ? gradeFromPercent(pct) : null;
                    return (
                      <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0E1A29]">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10 flex items-center justify-center font-bold text-xs text-[#6B1D2F] dark:text-white shrink-0">{s.rollNo}</div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm text-[#6B1D2F] dark:text-white truncate">{s.name}</div>
                          <div className="text-[11px] text-[#687789] dark:text-slate-400 font-mono">{s.admissionNo}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <input
                            type="number" min={0} max={maxMarks} step={1}
                            value={raw}
                            onChange={e => setMarksInput(prev => ({ ...prev, [s.id]: e.target.value }))}
                            placeholder="—"
                            aria-label={`Marks for ${s.name}`}
                            className={`w-20 px-2.5 py-1.5 text-sm text-center font-bold border rounded-lg focus:outline-hidden bg-white dark:bg-[#0B1A2C] dark:text-white ${
                              raw.trim() !== '' && !valid ? 'border-rose-400 focus:border-rose-500' : 'border-[#E3EAF0] dark:border-white/10 focus:border-[#159D96]'
                            }`}
                          />
                          <span className="w-8 text-center text-[11px] font-bold text-[#687789]">/ {maxMarks}</span>
                          {grade ? (
                            <span className={`w-14 text-center px-1.5 py-1 text-[11px] font-bold rounded border ${
                              pct! >= PASS_PCT
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
                                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900'
                            }`}>
                              {grade} · {Math.round(pct!)}%
                            </span>
                          ) : (
                            <span className="w-14 text-center text-[11px] text-slate-400">—</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-5 border-t border-[#E3EAF0] dark:border-white/10 flex items-center justify-between gap-3">
              <span className="text-[11px] text-[#687789] dark:text-slate-400">
                Blank or out-of-range entries are skipped. Grades use the CBSE A1–E scale.
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setIsMarksOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveMarks}
                  disabled={enteredCount === 0}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#159D96] hover:bg-[#11847e] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save {enteredCount > 0 ? `${enteredCount} ` : ''}Marks
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={pendingDeleteExam !== null}
        title="Delete this exam schedule?"
        message={pendingDeleteExam ? `"${pendingDeleteExam.name}" and all of its recorded marks will be permanently removed.` : ''}
        confirmLabel="Delete schedule"
        tone="danger"
        onConfirm={handleConfirmDeleteExam}
        onCancel={() => setPendingDeleteExam(null)}
      />
    </div>
  );
};

// Small inline download icon wrapper to avoid an extra import churn
const Download = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
