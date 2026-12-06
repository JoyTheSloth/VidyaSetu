import React, { useMemo, useState } from 'react';
import { Send, Calendar, FileText, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LeaveApplication, LeaveStatus, LeaveType } from '../../types';

const LEAVE_TYPES: LeaveType[] = ['Casual', 'Sick', 'Earned', 'Maternity', 'Other'];

const STATUS_PILL: Record<LeaveStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900',
};

function inclusiveDays(from: string, to: string): number {
  if (!from || !to) return 0;
  const a = new Date(from + 'T00:00:00').getTime();
  const b = new Date(to + 'T00:00:00').getTime();
  if (isNaN(a) || isNaN(b) || b < a) return 0;
  return Math.round((b - a) / 86400000) + 1;
}

export const TeacherLeave: React.FC = () => {
  const { leaveApplications, currentUser, applyLeave, showToast } = useApp();
  const today = new Date().toISOString().slice(0, 10);

  const [leaveType, setLeaveType] = useState<LeaveType>('Casual');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');

  const days = useMemo(() => inclusiveDays(fromDate, toDate), [fromDate, toDate]);

  const myLeaves = useMemo(
    () => leaveApplications
      .filter(l => l.staffId === currentUser.id)
      .slice()
      .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate)),
    [leaveApplications, currentUser.id]
  );

  const summary = useMemo(() => ({
    pending: myLeaves.filter(l => l.status === 'Pending').length,
    approved: myLeaves.filter(l => l.status === 'Approved').length,
    rejected: myLeaves.filter(l => l.status === 'Rejected').length,
  }), [myLeaves]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromDate || !toDate) { showToast('Please select both from and to dates', 'error'); return; }
    if (days <= 0) { showToast('To date must be on or after from date', 'error'); return; }
    if (!reason.trim()) { showToast('Please provide a reason for your leave', 'error'); return; }

    const payload: Omit<LeaveApplication, 'id'> = {
      staffId: currentUser.id,
      staffName: currentUser.name,
      employeeType: 'Teaching',
      leaveType,
      fromDate,
      toDate,
      days,
      reason: reason.trim(),
      appliedDate: today,
      status: 'Pending',
    };
    applyLeave(payload);
    showToast('Leave application submitted');
    setLeaveType('Casual');
    setFromDate('');
    setToDate('');
    setReason('');
  };

  const inputCls = 'w-full px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 bg-white dark:bg-[#0B1A2C] rounded-lg focus:outline-hidden focus:border-[#159D96]';
  const labelCls = 'text-xs font-semibold text-[#6B1D2F] dark:text-white block mb-1';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#6B1D2F] dark:text-white m-0">My Leave</h2>
        <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">
          Apply for leave and track the status of your applications • {currentUser.name}
        </p>
      </div>

      {/* Apply form */}
      <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-[#159D96]" />
          <h3 className="text-xl font-bold text-[#6B1D2F] dark:text-white m-0" style={{ fontSize: '16px' }}>Apply for Leave</h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Leave Type</label>
              <select value={leaveType} onChange={(e) => setLeaveType(e.target.value as LeaveType)} className={inputCls}>
                {LEAVE_TYPES.map(t => <option key={t} value={t}>{t} Leave</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Number of Days</label>
              <div className="flex items-center gap-2 w-full px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0B1A2C] rounded-lg">
                <Calendar className="w-4 h-4 text-[#687789]" />
                <span className="font-bold text-[#6B1D2F] dark:text-white">{days || 0}</span>
                <span className="text-[#687789] dark:text-slate-400">{days === 1 ? 'day (inclusive)' : 'days (auto-calculated)'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>From Date</label>
              <input type="date" value={fromDate} min={today} onChange={(e) => { setFromDate(e.target.value); if (toDate && e.target.value > toDate) setToDate(e.target.value); }} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>To Date</label>
              <input type="date" value={toDate} min={fromDate || today} onChange={(e) => setToDate(e.target.value)} className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Briefly describe the reason for your leave…"
              className={`${inputCls} resize-none`}
            />
          </div>

          <div className="flex justify-end pt-2 border-t border-[#E3EAF0] dark:border-white/10">
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold cursor-pointer"
            >
              <Send className="w-4 h-4" /> Submit Application
            </button>
          </div>
        </form>
      </div>

      {/* My applications */}
      <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#159D96]" />
            <h3 className="text-base font-bold text-[#6B1D2F] dark:text-white m-0">My Leave Applications</h3>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span className="flex items-center gap-1 text-amber-600"><Clock className="w-3.5 h-3.5" /> {summary.pending} Pending</span>
            <span className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="w-3.5 h-3.5" /> {summary.approved} Approved</span>
            <span className="flex items-center gap-1 text-rose-600"><XCircle className="w-3.5 h-3.5" /> {summary.rejected} Rejected</span>
          </div>
        </div>

        {myLeaves.length === 0 ? (
          <p className="text-sm text-[#687789] dark:text-slate-400 text-center py-8 m-0">
            You have not applied for any leave yet. Use the form above to submit your first application.
          </p>
        ) : (
          <div className="space-y-2.5">
            {myLeaves.map(l => (
              <div key={l.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3.5 rounded-lg border border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0B1A2C]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#6B1D2F] dark:text-white">{l.leaveType} Leave</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${STATUS_PILL[l.status]}`}>{l.status}</span>
                  </div>
                  <div className="text-xs text-[#687789] dark:text-slate-400 mt-1">
                    {l.fromDate} → {l.toDate} • {l.days} {l.days === 1 ? 'day' : 'days'} • Applied {l.appliedDate}
                  </div>
                  {l.reason && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">“{l.reason}”</p>}
                  {l.status !== 'Pending' && (
                    <p className="text-[11px] text-[#687789] dark:text-slate-400 mt-1">
                      {l.status} by {l.reviewedBy || '—'} on {l.reviewDate || '—'}
                      {l.reviewNote ? ` • ${l.reviewNote}` : ''}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
