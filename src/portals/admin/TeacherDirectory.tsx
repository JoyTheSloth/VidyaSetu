import React, { useMemo, useState } from 'react';
import { UserPlus, Mail, Phone, X, Check, Edit2, Trash2, Eye, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Teacher } from '../../types';
import { SubjectDetailsModal, SubjectAssignment } from '../common/SubjectDetailsModal';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';

export const TeacherDirectory: React.FC = () => {
  const { teachers, students, timetable, results, addTeacher, updateTeacher, deleteTeacher } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);
  const [detailFor, setDetailFor] = useState<{ teacher: Teacher; assignment: SubjectAssignment } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string; employeeId: string } | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    email: '',
    phone: '',
    designation: 'TGT Subject Teacher',
    status: 'Active' as 'Active' | 'On Leave' | 'Inactive'
  });
  const [assignments, setAssignments] = useState<SubjectAssignment[]>([]);

  /* Data-driven option lists (no hardcoded classes/subjects) */
  const classOptions = useMemo(
    () => Array.from(new Set(students.map(s => s.class)))
      .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b)),
    [students]
  );
  const sectionsFor = (cls: string) =>
    Array.from(new Set(students.filter(s => s.class === cls).map(s => s.section))).sort();

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    timetable.forEach(t => set.add(t.subject));
    results.forEach(r => set.add(r.subject));
    teachers.forEach(t => t.classesAssigned.forEach(c => set.add(c.subject)));
    return Array.from(set).sort();
  }, [timetable, results, teachers]);

  const defaultAssignment = (): SubjectAssignment => ({
    class: classOptions[0] ?? '10',
    section: sectionsFor(classOptions[0] ?? '10')[0] ?? 'A',
    subject: subjectOptions[0] ?? 'Mathematics',
  });

  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setFormData({
      name: '',
      employeeId: `TCH-${Math.floor(100 + Math.random() * 900)}`,
      email: '',
      phone: '+91 98300 00000',
      designation: 'TGT Subject Teacher',
      status: 'Active'
    });
    setAssignments([defaultAssignment()]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t: Teacher) => {
    setEditingTeacher(t);
    setFormData({
      name: t.name,
      employeeId: t.employeeId,
      email: t.email,
      phone: t.phone,
      designation: t.designation,
      status: t.status
    });
    setAssignments(t.classesAssigned.map(a => ({ class: a.class, section: a.section, subject: a.subject })));
    setIsModalOpen(true);
  };

  const updateAssignment = (idx: number, patch: Partial<SubjectAssignment>) => {
    setAssignments(prev => prev.map((a, i) => {
      if (i !== idx) return a;
      const next = { ...a, ...patch };
      // keep section valid when class changes
      if (patch.class && !sectionsFor(patch.class).includes(next.section)) {
        next.section = sectionsFor(patch.class)[0] ?? 'A';
      }
      return next;
    }));
  };
  const addAssignment = () => setAssignments(prev => [...prev, defaultAssignment()]);
  const removeAssignment = (idx: number) => setAssignments(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    const cleanAssignments = assignments.filter(a => a.class && a.section && a.subject);

    if (editingTeacher) {
      updateTeacher(editingTeacher.id, { ...formData, classesAssigned: cleanAssignments });
    } else {
      addTeacher({
        ...formData,
        employeeId: formData.employeeId || `TCH-${Math.floor(100 + Math.random() * 900)}`,
        phone: formData.phone || '+91 98300 00000',
        classesAssigned: cleanAssignments,
        employeeType: 'Teaching'
      });
    }

    setIsModalOpen(false);
    setEditingTeacher(null);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const fieldCls = 'w-full px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0E1A29] dark:text-slate-100 rounded-lg focus:outline-hidden focus:border-[#159D96]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17324D] dark:text-white m-0">Faculty & Staff Directory</h2>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">Manage teaching staff allocations, subject assignments & profiles</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Faculty Member
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          Faculty record saved with all subject & class assignments.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {teachers.map((t) => (
          <div key={t.id} className="bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs hover:border-teal-300 transition-all space-y-4 relative group">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center font-bold text-base text-[#159D96]">
                  {t.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#17324D] dark:text-white m-0">{t.name}</h3>
                  <div className="text-[11px] text-teal-700 font-semibold">{t.designation}</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">{t.employeeId}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {t.status}
                </span>
                <div className="flex items-center">
                  <button
                    title="Edit Teacher"
                    onClick={() => handleOpenEdit(t)}
                    className="p-1 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    title="Delete Teacher"
                    onClick={() => setPendingDelete({ id: t.id, name: t.name, employeeId: t.employeeId })}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{t.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{t.phone}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Teaching Allocation:
              </span>
              {t.classesAssigned.length === 0 ? (
                <p className="text-xs text-slate-400 italic m-0">No class/subject assigned yet.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {t.classesAssigned.map((a, i) => (
                    <div
                      key={`${a.class}-${a.section}-${a.subject}-${i}`}
                      className="flex items-center justify-between gap-2 text-xs bg-[#F7F9FC] dark:bg-[#0E1A29] border border-[#E3EAF0] dark:border-white/10 px-2.5 py-1.5 rounded"
                    >
                      <span className="text-slate-700 dark:text-slate-200 font-medium truncate">
                        {a.subject} <span className="text-slate-400">(Cl {a.class}-{a.section})</span>
                      </span>
                      <button
                        onClick={() => setDetailFor({ teacher: t, assignment: a })}
                        className="flex items-center gap-1 shrink-0 text-[10px] font-bold text-[#159D96] hover:text-[#11847e] dark:hover:text-teal-300 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> See Details
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#121F2F] rounded-xl shadow-xl w-full max-w-lg border border-[#E3EAF0] dark:border-white/10 overflow-hidden my-auto">
            <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 flex items-center justify-between bg-[#F7F9FC] dark:bg-[#0E1A29]">
              <h3 className="font-bold text-base text-[#17324D] dark:text-white m-0">
                {editingTeacher ? `Edit Faculty: ${editingTeacher.name}` : 'Add Faculty Member'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Faculty Full Name *</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dr. Alok Chatterjee"
                  className={fieldCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Email ID *</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="alok.c@bhims.edu"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Employee ID</label>
                  <input
                    type="text"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    placeholder="TCH-120"
                    className={fieldCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98300 00000"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Designation</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="TGT Subject Teacher"
                    className={fieldCls}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#243447] dark:text-slate-100 block mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as Teacher['status'] })}
                  className={fieldCls}
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Subject & class assignments */}
              <div className="pt-3 border-t border-[#E3EAF0] dark:border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#243447] dark:text-slate-100">Subject &amp; Class Assignments</label>
                  <button
                    type="button"
                    onClick={addAssignment}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#159D96] hover:text-[#11847e] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>

                {assignments.length === 0 && (
                  <p className="text-xs text-slate-400 italic m-0">No assignments — this teacher will see no classes in Attendance.</p>
                )}

                <div className="space-y-2">
                  {assignments.map((a, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_1fr_1.4fr_auto] gap-2 items-center">
                      <select
                        value={a.class}
                        onChange={(e) => updateAssignment(idx, { class: e.target.value })}
                        aria-label="Class"
                        className={fieldCls}
                      >
                        {classOptions.map(c => <option key={c} value={c}>Class {c}</option>)}
                      </select>
                      <select
                        value={a.section}
                        onChange={(e) => updateAssignment(idx, { section: e.target.value })}
                        aria-label="Section"
                        className={fieldCls}
                      >
                        {sectionsFor(a.class).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <select
                        value={a.subject}
                        onChange={(e) => updateAssignment(idx, { subject: e.target.value })}
                        aria-label="Subject"
                        className={fieldCls}
                      >
                        {subjectOptions.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => removeAssignment(idx)}
                        title="Remove assignment"
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E3EAF0] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg cursor-pointer"
                >
                  {editingTeacher ? 'Update Faculty' : 'Save Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailFor && (
        <SubjectDetailsModal
          teacherName={detailFor.teacher.name}
          employeeId={detailFor.teacher.employeeId}
          assignment={detailFor.assignment}
          onClose={() => setDetailFor(null)}
        />
      )}

      <ConfirmationModal
        isOpen={pendingDelete !== null}
        title="Remove this faculty member?"
        message={pendingDelete ? `${pendingDelete.name} (${pendingDelete.employeeId}) will be removed from the directory. Their timetable and marks records stay in history.` : ''}
        confirmLabel="Remove faculty"
        tone="danger"
        onConfirm={() => {
          if (pendingDelete) deleteTeacher(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
