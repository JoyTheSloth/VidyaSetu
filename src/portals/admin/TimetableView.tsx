import React, { useMemo, useState } from 'react';
import {
  Clock,
  AlertTriangle,
  ShieldCheck,
  Pencil,
  Trash2,
  Search,
  LayoutGrid,
  CalendarDays,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import type { TimetableSlot } from '../../types';

const DAYS: TimetableSlot['day'][] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const inputCls =
  'w-full px-3 py-2 text-sm border border-[#E3EAF0] rounded-lg focus:outline-hidden focus:border-[#159D96] dark:bg-[#0B1826] dark:border-white/10 dark:text-slate-100';

const cardCls =
  'bg-white rounded-xl border border-[#E3EAF0] p-5 shadow-xs dark:bg-[#1A1114] dark:border-white/10';

const primaryBtnCls =
  'px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold cursor-pointer';

type FormState = {
  day: TimetableSlot['day'];
  period: string;
  startTime: string;
  endTime: string;
  class: string;
  section: string;
  subject: string;
  teacherName: string;
  room: string;
};

const emptyForm: FormState = {
  day: 'Monday',
  period: '1',
  startTime: '',
  endTime: '',
  class: '',
  section: '',
  subject: '',
  teacherName: '',
  room: '',
};

const slotToForm = (s: TimetableSlot): FormState => ({
  day: s.day,
  period: String(s.period),
  startTime: s.startTime,
  endTime: s.endTime,
  class: s.class,
  section: s.section,
  subject: s.subject,
  teacherName: s.teacherName,
  room: s.room,
});

export const TimetableView: React.FC<{ role?: 'ADMIN' | 'TEACHER' | 'STUDENT' }> = ({
  role = 'ADMIN',
}) => {
  const {
    timetable,
    currentUser,
    teachers,
    addTimetableSlot,
    updateTimetableSlot,
    deleteTimetableSlot,
    showToast,
  } = useApp();

  const isAdmin = role === 'ADMIN';
  const isTeacher = role === 'TEACHER';
  const isStudent = role === 'STUDENT';
  const canEdit = isAdmin;

  // ---- Role scoping ----
  const scopedSlots = useMemo<TimetableSlot[]>(() => {
    if (isStudent) {
      const cid = currentUser.details?.classId;
      const sec = currentUser.details?.section;
      return timetable.filter(
        (t) => (!cid || t.class === cid) && (!sec || t.section === sec),
      );
    }
    if (isTeacher) {
      const subjects = currentUser.details?.subjects ?? [];
      return timetable.filter(
        (t) => t.teacherName === currentUser.name || subjects.includes(t.subject),
      );
    }
    return timetable;
  }, [timetable, currentUser, isStudent, isTeacher]);

  // ---- Class / section options ----
  const classOptions = useMemo(
    () => Array.from(new Set(scopedSlots.map((t) => t.class))).sort(),
    [scopedSlots],
  );
  const allSections = useMemo(
    () => Array.from(new Set(scopedSlots.map((t) => t.section))).sort(),
    [scopedSlots],
  );

  const studentClass = currentUser.details?.classId ?? '';
  const studentSection = currentUser.details?.section ?? '';

  const [selectedClass, setSelectedClass] = useState<string>(
    isStudent ? studentClass : 'All',
  );
  const [selectedSection, setSelectedSection] = useState<string>(
    isStudent ? studentSection : 'All',
  );

  const sectionOptions = useMemo(() => {
    if (selectedClass === 'All') return allSections;
    return Array.from(
      new Set(
        scopedSlots.filter((t) => t.class === selectedClass).map((t) => t.section),
      ),
    ).sort();
  }, [scopedSlots, selectedClass, allSections]);

  const showMasterGrid = isAdmin && selectedClass === 'All';

  // ---- View mode ----
  const [viewMode, setViewMode] = useState<'weekly' | 'daily'>('weekly');
  const [selectedDay, setSelectedDay] = useState<TimetableSlot['day']>('Monday');

  // ---- Search / filter ----
  const [query, setQuery] = useState('');

  // ---- Class/section filtering (after role scope) ----
  const classFilteredSlots = useMemo(() => {
    if (!isStudent && selectedClass !== 'All') {
      let list = scopedSlots.filter((t) => t.class === selectedClass);
      if (selectedSection !== 'All') list = list.filter((t) => t.section === selectedSection);
      return list;
    }
    return scopedSlots;
  }, [scopedSlots, selectedClass, selectedSection, isStudent]);

  const filteredSlots = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return classFilteredSlots;
    return classFilteredSlots.filter(
      (t) =>
        t.subject.toLowerCase().includes(q) ||
        t.teacherName.toLowerCase().includes(q),
    );
  }, [classFilteredSlots, query]);

  // ---- Conflict detection (global, real) ----
  const conflictIds = useMemo(() => {
    const set = new Set<string>();
    const byKey = new Map<string, TimetableSlot[]>();
    for (const s of timetable) {
      const key = `${s.day}#${s.period}`;
      const arr = byKey.get(key);
      if (arr) arr.push(s);
      else byKey.set(key, [s]);
    }
    for (const arr of byKey.values()) {
      for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
          const a = arr[i];
          const b = arr[j];
          const differentClassSection = a.class !== b.class || a.section !== b.section;
          if (!differentClassSection) continue;
          const teacherClash = a.teacherName && a.teacherName === b.teacherName;
          const roomClash = a.room && a.room === b.room;
          if (teacherClash || roomClash) {
            set.add(a.id);
            set.add(b.id);
          }
        }
      }
    }
    return set;
  }, [timetable]);

  const conflictCount = conflictIds.size;

  // ---- Periods present in current view ----
  const periods = useMemo(() => {
    const set = new Set(filteredSlots.map((t) => t.period));
    return Array.from(set).sort((a, b) => a - b);
  }, [filteredSlots]);

  // ---- Modal state ----
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<TimetableSlot | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      class: selectedClass !== 'All' ? selectedClass : '',
      section: selectedSection !== 'All' ? selectedSection : '',
    });
    setModalOpen(true);
  };

  const openEdit = (slot: TimetableSlot) => {
    setEditingId(slot.id);
    setForm(slotToForm(slot));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<TimetableSlot, 'id'> = {
      day: form.day,
      period: Number(form.period) || 1,
      startTime: form.startTime,
      endTime: form.endTime,
      class: form.class,
      section: form.section,
      subject: form.subject,
      teacherName: form.teacherName,
      room: form.room,
    };
    if (editingId) updateTimetableSlot(editingId, payload);
    else addTimetableSlot(payload);
    showToast('Timetable slot saved', 'success');
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteTimetableSlot(deleteTarget.id);
    showToast('Timetable slot deleted', 'success');
    setDeleteTarget(null);
  };

  // ---- Render helpers ----
  const ConflictBadge = () => (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] font-bold dark:bg-amber-500/20 dark:text-amber-300">
      <AlertTriangle className="w-3 h-3" /> Conflict
    </span>
  );

  const renderSlotCard = (slot: TimetableSlot) => {
    const conflicted = conflictIds.has(slot.id);
    return (
      <div
        key={slot.id}
        className="bg-[#F7F9FC] rounded-lg border border-[#E3EAF0] p-3 text-left dark:bg-[#0B1826] dark:border-white/10"
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-[#6B1D2F] m-0 dark:text-slate-100">
            {slot.subject}
          </p>
          {conflicted && <ConflictBadge />}
        </div>
        <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5 m-0">{slot.teacherName}</p>
        <p className="text-[11px] text-[#687789] dark:text-slate-400 mt-0.5 m-0">
          {slot.class}-{slot.section} • {slot.room}
        </p>
        <p className="text-[11px] font-mono text-teal-700 mt-1 m-0 dark:text-teal-300">
          {slot.startTime} - {slot.endTime}
        </p>
        {canEdit && (
          <div className="flex gap-1 mt-2 pt-2 border-t border-[#E3EAF0] dark:border-white/10">
            <button
              onClick={() => openEdit(slot)}
              className="p-1.5 rounded-md hover:bg-[#E3EAF0] text-slate-500 cursor-pointer dark:hover:bg-white/10"
              aria-label="Edit"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setDeleteTarget(slot)}
              className="p-1.5 rounded-md hover:bg-rose-50 text-rose-500 cursor-pointer dark:hover:bg-rose-500/20"
              aria-label="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const EmptyState = ({ label }: { label: string }) => (
    <div className="py-12 text-center text-[#687789] text-sm dark:text-slate-400">
      {label}
    </div>
  );

  // ============ WEEKLY GRID ============
  const renderWeeklyGrid = () => {
    if (periods.length === 0)
      return <EmptyState label="No timetable slots match the current filters." />;

    const cellSlots = (day: TimetableSlot['day'], period: number) =>
      filteredSlots.filter((t) => t.day === day && t.period === period);

    return (
      <>
        {/* Mobile Compact Card List (Desktop Untouched) */}
        <div className="md:hidden space-y-4">
          {DAYS.map((day) => {
            const dayPeriods = periods.flatMap((p) =>
              cellSlots(day, p).map((slot) => ({ ...slot, periodNum: p }))
            );
            if (dayPeriods.length === 0) return null;
            return (
              <div key={day} className="space-y-2">
                <div className="text-xs font-black text-[#6B1D2F] dark:text-rose-300 uppercase tracking-wider px-1">
                  {day}
                </div>
                <div className="space-y-2">
                  {dayPeriods.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-3 rounded-2xl bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] shadow-2xs flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {slot.subject}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {slot.teacherName} • {slot.room}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-[#6B1D2F]/10 text-[#6B1D2F] dark:bg-rose-950/50 dark:text-rose-300 text-[10px] font-bold shrink-0">
                        P{slot.periodNum}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (Completely Untouched) */}
        <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left text-xs font-bold text-[#6B1D2F] border border-[#E3EAF0] bg-[#F7F9FC] w-24 dark:text-slate-100 dark:bg-[#0B1826] dark:border-white/10">
                Period
              </th>
              {DAYS.map((d) => (
                <th
                  key={d}
                  className="p-2 text-left text-xs font-bold text-[#6B1D2F] border border-[#E3EAF0] bg-[#F7F9FC] dark:text-slate-100 dark:bg-[#0B1826] dark:border-white/10"
                >
                  {d.slice(0, 3)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {periods.map((p) => (
              <tr key={p}>
                <td className="p-2 font-bold text-[#687789] border border-[#E3EAF0] text-xs bg-[#F7F9FC] dark:bg-[#0B1826] dark:border-white/10">
                  P{p}
                </td>
                {DAYS.map((d) => {
                  const list = cellSlots(d, p);
                  return (
                    <td
                      key={d + p}
                      className="p-1.5 border border-[#E3EAF0] align-top dark:border-white/10"
                    >
                      {list.length === 0 ? (
                        <span className="text-[11px] text-slate-300 dark:text-slate-600">—</span>
                      ) : (
                        <div className="space-y-1.5">
                          {list.map(renderSlotCard)}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </>
    );
  };

  // ============ DAILY VIEW ============
  const renderDailyView = () => {
    const daySlots = filteredSlots
      .filter((t) => t.day === selectedDay)
      .sort((a, b) => a.period - b.period);

    return (
      <div className="space-y-4">
        {/* Day pills (Mon–Sat) */}
        <div className="flex gap-2 border-b border-[#E3EAF0] pb-2 overflow-x-auto dark:border-white/10">
          {DAYS.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                selectedDay === day
                  ? 'bg-[#159D96] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {daySlots.length === 0 ? (
          <EmptyState label={`No periods scheduled for ${selectedDay}.`} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {daySlots.map((slot) => (
              <div key={slot.id} className={cardCls}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    Period {slot.period}
                  </span>
                  <span className="text-xs font-mono text-teal-700 font-semibold flex items-center gap-1 dark:text-teal-300">
                    <Clock className="w-3.5 h-3.5" /> {slot.startTime} - {slot.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-[#6B1D2F] m-0 dark:text-slate-100">
                    {slot.subject}
                  </h3>
                  {conflictIds.has(slot.id) && <ConflictBadge />}
                </div>
                <p className="text-xs text-[#687789] mt-1 dark:text-slate-400">
                  Class {slot.class}-{slot.section} • {slot.room}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs dark:border-white/10">
                  <span className="text-slate-500 font-medium dark:text-slate-400">Faculty:</span>
                  <span className="font-semibold text-[#6B1D2F] dark:text-slate-100">
                    {slot.teacherName}
                  </span>
                </div>
                {canEdit && (
                  <div className="flex gap-1 mt-3">
                    <button
                      onClick={() => openEdit(slot)}
                      className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer dark:text-slate-300 dark:hover:bg-white/10"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(slot)}
                      className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-rose-500 hover:bg-rose-50 cursor-pointer dark:hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ============ TOOLBAR ============
  const renderToolbar = () => (
    <div className="flex flex-col lg:flex-row lg:items-center gap-3">
      {/* View mode toggle */}
      <div className="inline-flex rounded-lg border border-[#E3EAF0] p-0.5 bg-[#F7F9FC] dark:bg-[#0B1826] dark:border-white/10">
        <button
          onClick={() => setViewMode('weekly')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold cursor-pointer transition-colors ${
            viewMode === 'weekly'
              ? 'bg-[#159D96] text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <LayoutGrid className="w-4 h-4" /> Weekly
        </button>
        <button
          onClick={() => setViewMode('daily')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold cursor-pointer transition-colors ${
            viewMode === 'daily'
              ? 'bg-[#159D96] text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <CalendarDays className="w-4 h-4" /> Daily
        </button>
      </div>

      {/* Class / Section selectors */}
      {!isStudent && (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setSelectedSection('All');
            }}
            className={`w-auto ${inputCls}`}
          >
            {isAdmin && <option value="All">All Classes (Master)</option>}
            {classOptions.map((c) => (
              <option key={c} value={c}>
                Class {c}
              </option>
            ))}
          </select>

          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className={`w-auto ${inputCls}`}
          >
            <option value="All">All Sections</option>
            {sectionOptions.map((s) => (
              <option key={s} value={s}>
                Section {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {isStudent && (
        <span className="text-xs font-semibold text-[#687789] dark:text-slate-400">
          Class {studentClass || '—'} • Section {studentSection || '—'}
        </span>
      )}

      {/* Search */}
      <div className="relative lg:ml-auto">
        <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subject or teacher…"
          className={`w-full pl-9 ${inputCls}`}
        />
      </div>

      {canEdit && (
        <button onClick={openAdd} className={primaryBtnCls}>
          + Add Slot
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#6B1D2F] m-0 dark:text-slate-100">
            Master Class Timetable &amp; Scheduling
          </h2>
          <p className="text-xs text-[#687789] mt-0.5 dark:text-slate-400">
            Automated period conflict detection for faculty and classrooms
          </p>
        </div>
        {conflictCount === 0 ? (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
            No Room / Teacher Conflicts Detected
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-300" />
            {conflictCount} Conflict{conflictCount > 1 ? 's' : ''} Detected
          </div>
        )}
      </div>

      {renderToolbar()}

      <div className={cardCls}>
        {viewMode === 'weekly' ? renderWeeklyGrid() : renderDailyView()}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg border border-[#E3EAF0] dark:bg-[#1A1114] dark:border-white/10">
            <div className="flex items-center justify-between p-5 border-b border-[#E3EAF0] dark:border-white/10">
              <h3 className="text-lg font-bold text-[#6B1D2F] m-0 dark:text-slate-100">
                {editingId ? 'Edit Timetable Slot' : 'Add Timetable Slot'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-slate-200"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Day
                  </label>
                  <select
                    value={form.day}
                    onChange={(e) =>
                      setForm({ ...form, day: e.target.value as TimetableSlot['day'] })
                    }
                    className={inputCls}
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Period
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Class
                  </label>
                  <input
                    required
                    value={form.class}
                    onChange={(e) => setForm({ ...form, class: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Section
                  </label>
                  <input
                    required
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Subject
                  </label>
                  <input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Teacher
                  </label>
                  <select
                    required
                    value={form.teacherName}
                    onChange={(e) => setForm({ ...form, teacherName: e.target.value })}
                    className={inputCls}
                  >
                    <option value="">Select faculty…</option>
                    {teachers
                      .filter((t) => t.employeeType === 'Teaching')
                      .map((t) => (
                        <option key={t.id} value={t.name}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#687789] block mb-1 dark:text-slate-400">
                    Room
                  </label>
                  <input
                    required
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer dark:text-slate-300 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button type="submit" className={primaryBtnCls}>
                  {editingId ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmationModal
        isOpen={deleteTarget !== null}
        title="Delete Timetable Slot"
        message={
          deleteTarget
            ? `Remove ${deleteTarget.subject} (Class ${deleteTarget.class}-${deleteTarget.section}, ${deleteTarget.day} Period ${deleteTarget.period}) from the timetable?`
            : ''
        }
        confirmLabel="Delete"
        tone="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
