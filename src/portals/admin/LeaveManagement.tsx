import React, { useMemo, useState } from 'react';
import { Search, Check, X, Inbox, Users, Calendar, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LeaveApplication, LeaveStatus } from '../../types';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';

type FilterKey = 'All' | 'Pending' | 'Approved' | 'Rejected';

const STATUS_PILL: Record<LeaveStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900',
};

const TYPE_PILL: Record<string, string> = {
  Casual: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900',
  Sick: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900',
  Earned: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
  Maternity: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-900',
  Other: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
};

const TABS: FilterKey[] = ['All', 'Pending', 'Approved', 'Rejected'];

export const LeaveManagement: React.FC = () => {
  const { leaveApplications, currentUser, approveLeave, rejectLeave, showToast } = useApp();
  const [filter, setFilter] = useState<FilterKey>('All');
  const [search, setSearch] = useState('');

  const [approveTarget, setApproveTarget] = useState<LeaveApplication | null>(null);
  const [rejectTarget, setRejectTarget] = useState<LeaveApplication | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const counts = useMemo(() => ({
    All: leaveApplications.length,
    Pending: leaveApplications.filter(l => l.status === 'Pending').length,
    Approved: leaveApplications.filter(l => l.status === 'Approved').length,
    Rejected: leaveApplications.filter(l => l.status === 'Rejected').length,
  }), [leaveApplications]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return leaveApplications
      .filter(l => (filter === 'All' ? true : l.status === filter))
      .filter(l => (term ? l.staffName.toLowerCase().includes(term) : true))
      .slice()
      .sort((a, b) => (a.status === b.status ? b.appliedDate.localeCompare(a.appliedDate) : a.status.localeCompare(b.status)));
  }, [leaveApplications, filter, search]);

  const doApprove = () => {
    if (!approveTarget) return;
    approveLeave(approveTarget.id, currentUser.name);
    showToast(`Approved ${approveTarget.leaveType.toLowerCase()} leave for ${approveTarget.staffName}`);
    setApproveTarget(null);
  };

  const doReject = () => {
    if (!rejectTarget) return;
    const note = rejectNote.trim() || undefined;
    rejectLeave(rejectTarget.id, currentUser.name, note);
    showToast(`Rejected ${rejectTarget.leaveType.toLowerCase()} leave for ${rejectTarget.staffName}`, 'info');
    setRejectTarget(null);
    setRejectNote('');
  };

  const StatTile: React.FC<{ label: string; value: number; accent: string }> = ({ label, value, accent }) => (
    <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
      <div className={`text-xs font-semibold ${accent} uppercase tracking-wider`}>{label}</div>
      <div className="text-2xl font-bold text-[#6B1D2F] dark:text-white mt-1">{value}</div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#6B1D2F] dark:text-white m-0">Leave Management</h2>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">
            Review, approve or reject staff leave applications • {counts.All} total applications
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-[#687789] dark:text-slate-400 bg-white dark:bg-[#1A1114] border border-[#E3EAF0] dark:border-white/10 rounded-lg px-3 py-2 shadow-xs">
          <FileText className="w-4 h-4 text-[#159D96]" />
          Reviewing as <span className="font-semibold text-[#6B1D2F] dark:text-white">{currentUser.name}</span>
        </div>
      </div>

      {/* Summary counts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <StatTile label="Total" value={counts.All} accent="text-[#159D96]" />
        <StatTile label="Pending" value={counts.Pending} accent="text-amber-600" />
        <StatTile label="Approved" value={counts.Approved} accent="text-emerald-600" />
        <StatTile label="Rejected" value={counts.Rejected} accent="text-rose-600" />
      </div>

      {/* Filter tabs + search */}
      <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-1 flex-wrap">
          {TABS.map(t => {
            const active = filter === t;
            return (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#159D96] text-white'
                    : 'text-[#687789] hover:bg-[#F7F9FC] dark:hover:bg-white/5'
                }`}
              >
                {t}
                <span className={`ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${active ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/10'}`}>
                  {counts[t]}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by staff name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9FC] dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10 rounded-lg focus:outline-hidden focus:border-[#159D96]"
          />
        </div>
      </div>

      {/* Applications list */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-10 text-center shadow-xs">
          <Inbox className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-[#687789] dark:text-slate-400 m-0">No leave applications in this view.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(l => {
            const pending = l.status === 'Pending';
            return (
              <div key={l.id} className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
                <div className="flex flex-col lg:flex-row gap-3 lg:items-start lg:justify-between">
                  {/* Details */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#6B1D2F] dark:text-white">{l.staffName}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${TYPE_PILL[l.leaveType] || TYPE_PILL.Other}`}>
                        {l.leaveType} Leave
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${STATUS_PILL[l.status]}`}>{l.status}</span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded border bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/10 dark:text-slate-300 dark:border-white/10">
                        {l.employeeType}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-[#687789] dark:text-slate-400">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {l.fromDate} → {l.toDate}</span>
                      <span><b className="text-[#6B1D2F] dark:text-white">{l.days}</b> {l.days === 1 ? 'day' : 'days'}</span>
                      <span>Applied: {l.appliedDate}</span>
                    </div>
                    {l.reason && (
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 bg-[#F7F9FC] dark:bg-[#0B1A2C] border border-[#E3EAF0] dark:border-white/10 rounded-lg p-2.5">
                        <span className="text-xs font-semibold text-[#687789] dark:text-slate-400">Reason: </span>{l.reason}
                      </p>
                    )}
                    {!pending && (
                      <p className="mt-2 text-[11px] text-[#687789] dark:text-slate-400">
                        Reviewed by {l.reviewedBy || '—'} on {l.reviewDate || '—'}
                        {l.reviewNote ? ` • Note: ${l.reviewNote}` : ''}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  {pending && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setApproveTarget(l)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => { setRejectTarget(l); setRejectNote(''); }}
                        className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900 dark:hover:bg-rose-900/60 rounded-lg text-sm font-semibold cursor-pointer"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Approve confirmation (shared ConfirmationModal) */}
      <ConfirmationModal
        isOpen={!!approveTarget}
        title="Approve Leave"
        message={
          approveTarget
            ? `Approve ${approveTarget.leaveType.toLowerCase()} leave for ${approveTarget.staffName} (${approveTarget.fromDate} to ${approveTarget.toDate}, ${approveTarget.days} ${approveTarget.days === 1 ? 'day' : 'days'})?`
            : ''
        }
        confirmLabel="Approve"
        cancelLabel="Cancel"
        tone="primary"
        onConfirm={doApprove}
        onCancel={() => setApproveTarget(null)}
      />

      {/* Reject modal with optional note */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1114] rounded-xl shadow-xl w-full max-w-lg border border-[#E3EAF0] dark:border-white/10 overflow-hidden">
            <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 bg-[#F7F9FC] dark:bg-[#0B1A2C] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#6B1D2F] dark:text-white m-0">Reject Leave Application</h3>
              <button onClick={() => setRejectTarget(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#687789] dark:text-slate-400 m-0">
                Reject <b className="text-[#6B1D2F] dark:text-white">{rejectTarget.staffName}</b>'s{' '}
                {rejectTarget.leaveType.toLowerCase()} leave ({rejectTarget.fromDate} → {rejectTarget.toDate}).
              </p>
              <div>
                <label className="text-xs font-semibold text-[#6B1D2F] dark:text-white block mb-1">Reason / note (optional)</label>
                <textarea
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  rows={3}
                  placeholder="e.g. Insufficient notice; please reschedule."
                  className="w-full px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1A2C] focus:outline-hidden focus:border-[#159D96] resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E3EAF0] dark:border-white/10">
                <button
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={doReject}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
                >
                  <Users className="w-4 h-4" /> Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
