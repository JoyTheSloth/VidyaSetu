import React, { useMemo, useState } from 'react';
import {
  AlertTriangle, Download, Clock, Building2, Users, History, X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PayrollRecord } from '../../types';
import { downloadCSV } from '../../utils/download';

const MONTH_SHORT: Record<string, string> = {
  January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
  July: '07', August: '08', September: '09', October: '10', November: '11', December: '12',
};
const PAYMENT_MODES = ['NEFT', 'IMPS', 'Cheque', 'Cash'];

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const TODAY = new Date();

function daysOverdue(dueDate: string): number {
  const due = new Date(dueDate + 'T00:00:00');
  const startOfDay = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  return Math.round((startOfDay.getTime() - due.getTime()) / 86400000);
}

function nextTransactionRef(existing: PayrollRecord[], month: string, year: number): string {
  const prefix = `PAY-${year}-${MONTH_SHORT[month] || '01'}-`;
  let max = 0;
  existing.forEach((p) => {
    if (p.transactionRef && p.transactionRef.startsWith(prefix)) {
      const seq = parseInt(p.transactionRef.slice(prefix.length), 10);
      if (!Number.isNaN(seq) && seq > max) max = seq;
    }
  });
  return `${prefix}${String(max + 1).padStart(4, '0')}`;
}

export const PendingPayments: React.FC = () => {
  const { payroll, markPayrollPaid, showToast } = useApp();

  const [typeFilter, setTypeFilter] = useState<'All' | 'Teaching' | 'Non-Teaching'>('All');
  const [sortByDue, setSortByDue] = useState(true);

  const [payTarget, setPayTarget] = useState<PayrollRecord | null>(null);
  const [payForm, setPayForm] = useState({ paidDate: new Date().toISOString().slice(0, 10), paymentMode: 'NEFT' });

  const unpaid = useMemo(() => {
    const list = payroll.filter((p) => p.status !== 'Paid');
    const filtered = list.filter((p) => typeFilter === 'All' || p.employeeType === typeFilter);
    return [...filtered].sort((a, b) =>
      sortByDue ? a.dueDate.localeCompare(b.dueDate) : b.netSalary - a.netSalary
    );
  }, [payroll, typeFilter, sortByDue]);

  const history = useMemo(
    () =>
      payroll
        .filter((p) => p.status === 'Paid' && p.paidDate)
        .sort((a, b) => (b.paidDate || '').localeCompare(a.paidDate || ''))
        .slice(0, 10),
    [payroll]
  );

  // Department / type-wise aggregate of unpaid dues
  const groups = useMemo(() => {
    const map = new Map<string, { key: string; type: string; department: string; count: number; amount: number; overdue: number }>();
    unpaid.forEach((p) => {
      const key = `${p.employeeType} • ${p.department}`;
      const dod = daysOverdue(p.dueDate);
      const g = map.get(key) || { key, type: p.employeeType, department: p.department, count: 0, amount: 0, overdue: 0 };
      g.count += 1;
      g.amount += p.netSalary;
      if (dod > 0) g.overdue += 1;
      map.set(key, g);
    });
    return Array.from(map.values()).sort((a, b) => b.amount - a.amount);
  }, [unpaid]);

  const typeTotals = useMemo(() => {
    const sum = (t: 'Teaching' | 'Non-Teaching') => unpaid.filter((p) => p.employeeType === t);
    const teaching = sum('Teaching');
    const nonTeaching = sum('Non-Teaching');
    return {
      teaching: { count: teaching.length, amount: teaching.reduce((s, p) => s + p.netSalary, 0) },
      nonTeaching: { count: nonTeaching.length, amount: nonTeaching.reduce((s, p) => s + p.netSalary, 0) },
      total: { count: unpaid.length, amount: unpaid.reduce((s, p) => s + p.netSalary, 0) },
    };
  }, [unpaid]);

  const overdueCount = unpaid.filter((p) => daysOverdue(p.dueDate) > 0).length;

  const openPay = (rec: PayrollRecord) => {
    setPayForm({ paidDate: new Date().toISOString().slice(0, 10), paymentMode: 'NEFT' });
    setPayTarget(rec);
  };

  const confirmPay = () => {
    if (!payTarget) return;
    const ref = nextTransactionRef(payroll, payTarget.month, payTarget.year);
    markPayrollPaid(payTarget.id, payForm.paidDate, payForm.paymentMode, ref);
    showToast(`Payment recorded for ${payTarget.staffName} • ${inr(payTarget.netSalary)}`, 'success');
    setPayTarget(null);
  };

  const downloadPending = () => {
    const headers = ['Staff Name', 'Employee ID', 'Type', 'Department', 'Designation', 'Month', 'Year', 'Net Salary', 'Status', 'Due Date', 'Days Overdue'];
    const rows = unpaid.map((p) => [
      p.staffName, p.employeeId, p.employeeType, p.department, p.designation, p.month, p.year,
      p.netSalary, p.status, p.dueDate, Math.max(0, daysOverdue(p.dueDate)),
    ]);
    downloadCSV(`vidyasetu_pending_payments_${new Date().toISOString().slice(0, 10)}.csv`, [headers, ...rows]);
    showToast('Pending payments list downloaded.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#6B1D2F] dark:text-white m-0">Pending Payments</h2>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">
            Unpaid salaries for teaching &amp; non-teaching staff • as of {TODAY.toLocaleDateString('en-IN')}
          </p>
        </div>
        <button
          onClick={downloadPending}
          className="flex items-center gap-2 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" /> Download Pending List
        </button>
      </div>

      {/* Top summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#687789] dark:text-slate-400">
            <Clock className="w-4 h-4 text-amber-500" /> Total Pending
          </div>
          <div className="text-2xl font-bold text-[#6B1D2F] dark:text-white mt-2">{inr(typeTotals.total.amount)}</div>
          <div className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">{typeTotals.total.count} records</div>
        </div>
        <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#687789] dark:text-slate-400">
            <Users className="w-4 h-4 text-[#159D96]" /> Teaching
          </div>
          <div className="text-2xl font-bold text-[#6B1D2F] dark:text-white mt-2">{inr(typeTotals.teaching.amount)}</div>
          <div className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">{typeTotals.teaching.count} staff</div>
        </div>
        <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#687789] dark:text-slate-400">
            <Building2 className="w-4 h-4 text-sky-500" /> Non-Teaching
          </div>
          <div className="text-2xl font-bold text-[#6B1D2F] dark:text-white mt-2">{inr(typeTotals.nonTeaching.amount)}</div>
          <div className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">{typeTotals.nonTeaching.count} staff</div>
        </div>
        <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#687789] dark:text-slate-400">
            <AlertTriangle className="w-4 h-4 text-rose-500" /> Overdue
          </div>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-2">{overdueCount}</div>
          <div className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">past due date</div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-[#1A1114] p-4 rounded-xl border border-[#E3EAF0] dark:border-white/10 shadow-xs flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#687789] dark:text-slate-400">Staff type:</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | 'Teaching' | 'Non-Teaching')}
            className="px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
          >
            <option value="All">All</option>
            <option value="Teaching">Teaching</option>
            <option value="Non-Teaching">Non-Teaching</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-[#6B1D2F] dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={sortByDue}
            onChange={(e) => setSortByDue(e.target.checked)}
            className="accent-[#159D96] cursor-pointer"
          />
          Sort by due date
        </label>
      </div>

      {/* Grouped aggregate */}
      {groups.length > 0 && (
        <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#6B1D2F] dark:text-white m-0">Department / Type-wise Dues</h3>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5 mb-4">Grouped aggregate of outstanding salary payable</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {groups.map((g) => (
              <div key={g.key} className="border border-[#E3EAF0] dark:border-white/10 rounded-lg p-4 bg-[#F7F9FC] dark:bg-white/5">
                <div className="text-xs font-semibold text-[#687789] dark:text-slate-400">{g.type}</div>
                <div className="text-sm font-bold text-[#6B1D2F] dark:text-white">{g.department}</div>
                <div className="mt-2 flex items-end justify-between">
                  <div>
                    <div className="text-lg font-bold text-[#6B1D2F] dark:text-white">{inr(g.amount)}</div>
                    <div className="text-[11px] text-[#687789] dark:text-slate-400">{g.count} staff</div>
                  </div>
                  {g.overdue > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded border text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/10 dark:border-rose-400/30">
                      {g.overdue} overdue
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Individual unpaid list */}
      <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E3EAF0] dark:border-white/10">
          <h3 className="text-sm font-bold text-[#6B1D2F] dark:text-white m-0">Individual Pending Dues</h3>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">Staff-level breakdown with due-date tracking</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F9FC] dark:bg-white/5 text-xs font-semibold text-[#687789] dark:text-slate-400 uppercase border-b border-[#E3EAF0] dark:border-white/10">
              <tr>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-right">Net Salary</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Overdue</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/10">
              {unpaid.map((p) => {
                const dod = daysOverdue(p.dueDate);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#6B1D2F] dark:text-white">{p.staffName}</div>
                      <div className="text-[11px] text-[#687789] dark:text-slate-400">{p.employeeId} • {p.designation}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">{p.employeeType}</td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">{p.department}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#6B1D2F] dark:text-white">{inr(p.netSalary)}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{p.dueDate}</td>
                    <td className="px-4 py-3.5">
                      {dod > 0 ? (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded border text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/10 dark:border-rose-400/30">
                          {dod}d overdue
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded border text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/10 dark:border-amber-400/30">
                          due in {Math.abs(dod)}d
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => openPay(p)}
                        className="px-3 py-1.5 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Mark Paid
                      </button>
                    </td>
                  </tr>
                );
              })}
              {unpaid.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#687789] dark:text-slate-400 text-sm">
                    No pending payments {typeFilter === 'All' ? '' : `for ${typeFilter} staff`}. All caught up!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment history */}
      <div className="bg-white dark:bg-[#1A1114] rounded-xl border border-[#E3EAF0] dark:border-white/10 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E3EAF0] dark:border-white/10 flex items-center gap-2">
          <History className="w-4 h-4 text-[#159D96]" />
          <h3 className="text-sm font-bold text-[#6B1D2F] dark:text-white m-0">Recent Payment History</h3>
        </div>
        <div className="divide-y divide-[#E3EAF0] dark:divide-white/10">
          {history.map((p) => (
            <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-[#6B1D2F] dark:text-white text-sm truncate">{p.staffName}</div>
                <div className="text-[11px] text-[#687789] dark:text-slate-400">{p.month} {p.year} • {p.department}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-semibold text-emerald-600 dark:text-emerald-400 text-sm">{inr(p.netSalary)}</div>
                <div className="text-[11px] font-mono text-[#687789] dark:text-slate-400">{p.paidDate} • {p.paymentMode} • {p.transactionRef}</div>
              </div>
            </div>
          ))}
          {history.length === 0 && (
            <div className="px-5 py-8 text-center text-[#687789] dark:text-slate-400 text-sm">No payments recorded yet.</div>
          )}
        </div>
      </div>

      {/* Pay modal */}
      {payTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1114] rounded-xl shadow-xl w-full max-w-lg border border-[#E3EAF0] dark:border-white/10 overflow-hidden">
            <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 flex items-center justify-between bg-[#F7F9FC] dark:bg-white/5">
              <h3 className="font-bold text-base text-[#6B1D2F] dark:text-white m-0">Record Payment — {payTarget.staffName}</h3>
              <button onClick={() => setPayTarget(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-[#F7F9FC] dark:bg-white/5 rounded-lg p-3 text-xs text-[#687789] dark:text-slate-400">
                {payTarget.employeeId} • {payTarget.department} • Net payable {inr(payTarget.netSalary)}
              </div>
              <div>
                <label className="text-xs font-semibold text-[#243447] dark:text-slate-200 block mb-1">Paid Date</label>
                <input
                  type="date"
                  value={payForm.paidDate}
                  onChange={(e) => setPayForm({ ...payForm, paidDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#243447] dark:text-slate-200 block mb-1">Payment Mode</label>
                <select
                  value={payForm.paymentMode}
                  onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
                >
                  {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E3EAF0] dark:border-white/10">
                <button
                  onClick={() => setPayTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmPay}
                  className="px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Confirm Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
