import React, { useMemo, useState } from 'react';
import {
  Search, Download, Printer, CheckCircle2, Wallet, Clock, Users,
  FileSpreadsheet, X, BadgeIndianRupee,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PayrollRecord, PayrollStatus } from '../../types';
import { downloadCSV, printReport } from '../../utils/download';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_SHORT: Record<string, string> = {
  January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
  July: '07', August: '08', September: '09', October: '10', November: '11', December: '12',
};
const PAYMENT_MODES = ['NEFT', 'IMPS', 'Cheque', 'Cash'];

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const STATUS_PILL: Record<PayrollStatus, string> = {
  Paid: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/10 dark:border-emerald-400/30',
  Pending: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/10 dark:border-amber-400/30',
  Processing: 'text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-500/10 dark:border-sky-400/30',
};

type SortKey = 'status' | 'pending' | 'dueDate' | 'netSalary' | 'name';

interface PayForm {
  paidDate: string;
  paymentMode: string;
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

export const PayrollManagement: React.FC = () => {
  const { payroll, markPayrollPaid, showToast } = useApp();

  // Default to the most recent month/year present in payroll data.
  const latest = useMemo(() => {
    let bestYear = new Date().getFullYear();
    let bestMonthIdx = new Date().getMonth();
    payroll.forEach((p) => {
      const mi = MONTHS.indexOf(p.month);
      if (p.year > bestYear || (p.year === bestYear && mi > bestMonthIdx)) {
        bestYear = p.year;
        bestMonthIdx = mi;
      }
    });
    return { year: bestYear, month: MONTHS[bestMonthIdx] };
  }, [payroll]);

  const [month, setMonth] = useState(latest.month);
  const [year, setYear] = useState(latest.year);
  const [typeFilter, setTypeFilter] = useState<'All' | 'Teaching' | 'Non-Teaching'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PayrollStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('status');

  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Single-record pay modal
  const [payTarget, setPayTarget] = useState<PayrollRecord[] | null>(null);
  const [payForm, setPayForm] = useState<PayForm>({ paidDate: new Date().toISOString().slice(0, 10), paymentMode: 'NEFT' });

  const years = useMemo(() => {
    const set = new Set<number>([latest.year, new Date().getFullYear()]);
    payroll.forEach((p) => set.add(p.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [payroll, latest.year]);

  const periodRecords = useMemo(
    () => payroll.filter((p) => p.month === month && p.year === year),
    [payroll, month, year]
  );

  const summary = useMemo(() => {
    const paid = periodRecords.filter((p) => p.status === 'Paid');
    const pending = periodRecords.filter((p) => p.status !== 'Paid');
    return {
      totalAmount: periodRecords.reduce((s, p) => s + p.netSalary, 0),
      totalCount: periodRecords.length,
      paidAmount: paid.reduce((s, p) => s + p.netSalary, 0),
      paidCount: paid.length,
      pendingAmount: pending.reduce((s, p) => s + p.netSalary, 0),
      pendingCount: pending.length,
    };
  }, [periodRecords]);

  const visible = useMemo(() => {
    let list = periodRecords.filter((p) => {
      const matchesType = typeFilter === 'All' || p.employeeType === typeFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesSearch =
        !searchTerm ||
        p.staffName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.department.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesType && matchesStatus && matchesSearch;
    });

    const statusRank: Record<PayrollStatus, number> = { Pending: 0, Processing: 1, Paid: 2 };
    list = [...list].sort((a, b) => {
      switch (sortKey) {
        case 'pending': {
          // pending-first ordering (unpaid before paid), then by due date
          const aU = a.status === 'Paid' ? 1 : 0;
          const bU = b.status === 'Paid' ? 1 : 0;
          if (aU !== bU) return aU - bU;
          return a.dueDate.localeCompare(b.dueDate);
        }
        case 'dueDate':
          return a.dueDate.localeCompare(b.dueDate);
        case 'netSalary':
          return b.netSalary - a.netSalary;
        case 'name':
          return a.staffName.localeCompare(b.staffName);
        case 'status':
        default:
          return statusRank[a.status] - statusRank[b.status] || a.dueDate.localeCompare(b.dueDate);
      }
    });
    return list;
  }, [periodRecords, typeFilter, statusFilter, searchTerm, sortKey]);

  const visibleUnpaidIds = visible.filter((p) => p.status !== 'Paid').map((p) => p.id);
  const allVisibleSelected = visibleUnpaidIds.length > 0 && visibleUnpaidIds.every((id) => selected.has(id));

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllVisible = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) visibleUnpaidIds.forEach((id) => next.delete(id));
      else visibleUnpaidIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const openPayModal = (records: PayrollRecord[]) => {
    const payable = records.filter((r) => r.status !== 'Paid');
    if (payable.length === 0) {
      showToast('Selected records are already paid.', 'info');
      return;
    }
    setPayForm({ paidDate: new Date().toISOString().slice(0, 10), paymentMode: 'NEFT' });
    setPayTarget(payable);
  };

  const handleConfirmPay = () => {
    if (!payTarget || payTarget.length === 0) return;
    // Working copy so bulk refs increment correctly.
    let working = [...payroll];
    payTarget.forEach((rec) => {
      const ref = nextTransactionRef(working, rec.month, rec.year);
      markPayrollPaid(rec.id, payForm.paidDate, payForm.paymentMode, ref);
      working = working.map((p) => (p.id === rec.id ? { ...p, status: 'Paid' as PayrollStatus, paidDate: payForm.paidDate, paymentMode: payForm.paymentMode, transactionRef: ref } : p));
    });
    const total = payTarget.reduce((s, r) => s + r.netSalary, 0);
    showToast(`${payTarget.length} payroll record${payTarget.length > 1 ? 's' : ''} marked Paid • ${inr(total)}`, 'success');
    setSelected(new Set());
    setPayTarget(null);
  };

  const handleDownload = () => {
    const headers = ['Staff Name', 'Employee ID', 'Type', 'Department', 'Designation', 'Month', 'Year', 'Basic', 'Allowances', 'Deductions', 'Net Salary', 'Status', 'Due Date', 'Paid Date', 'Payment Mode', 'Transaction Ref'];
    const rows = visible.map((p) => [
      p.staffName, p.employeeId, p.employeeType, p.department, p.designation, p.month, p.year,
      p.basic, p.allowances, p.deductions, p.netSalary, p.status, p.dueDate,
      p.paidDate || '', p.paymentMode || '', p.transactionRef || '',
    ]);
    downloadCSV(`vidyasetu_payroll_${month}_${year}.csv`, [headers, ...rows]);
    showToast('Payroll report downloaded.', 'success');
  };

  const handlePrint = () => {
    const rows = visible
      .map((p) => `<tr><td>${p.staffName}</td><td>${p.employeeId}</td><td>${p.department}</td><td>${inr(p.netSalary)}</td><td>${p.status}</td><td>${p.dueDate}</td><td>${p.transactionRef || '—'}</td></tr>`)
      .join('');
    printReport(
      `Payroll ${month} ${year}`,
      `<h1 class="brand">Vidyasetu — Payroll Report</h1><p class="sub">${month} ${year} • Generated ${new Date().toLocaleDateString('en-IN')}</p>
       <table><thead><tr><th>Staff</th><th>Emp ID</th><th>Dept</th><th>Net Salary</th><th>Status</th><th>Due</th><th>Ref</th></tr></thead><tbody>${rows}</tbody></table>`
    );
  };

  const summaryCards = [
    { label: 'Total Payroll', value: inr(summary.totalAmount), sub: `${summary.totalCount} records`, icon: Wallet, tone: 'text-[#159D96] bg-[#159D96]/10' },
    { label: 'Paid', value: inr(summary.paidAmount), sub: `${summary.paidCount} cleared`, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'Pending', value: inr(summary.pendingAmount), sub: `${summary.pendingCount} awaiting`, icon: Clock, tone: 'text-amber-600 bg-amber-50' },
    { label: 'Staff In Period', value: String(summary.totalCount), sub: `${month} ${year}`, icon: Users, tone: 'text-sky-600 bg-sky-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17324D] dark:text-white m-0">Payroll Management</h2>
          <p className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">Record staff salary payments, track status and export payslip reports</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-white/5 dark:hover:bg-white/10 dark:text-slate-200 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Download Payslips
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((c) => (
          <div key={c.label} className="bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#687789] dark:text-slate-400">{c.label}</span>
              <span className={`p-1.5 rounded-lg ${c.tone}`}>
                <c.icon className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-[#17324D] dark:text-white mt-3 tracking-tight">{c.value}</div>
            <div className="text-xs text-[#687789] dark:text-slate-400 mt-0.5">{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-[#121F2F] p-4 rounded-xl border border-[#E3EAF0] dark:border-white/10 shadow-xs flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, ID or department…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
            >
              {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
            >
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'All' | 'Teaching' | 'Non-Teaching')}
              className="px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
            >
              <option value="All">All Staff</option>
              <option value="Teaching">Teaching</option>
              <option value="Non-Teaching">Non-Teaching</option>
            </select>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="px-3 py-2 text-sm border border-[#E3EAF0] dark:border-white/10 dark:bg-[#0F1B29] rounded-lg focus:outline-hidden focus:border-[#159D96]"
            >
              <option value="status">Sort: Status</option>
              <option value="pending">Sort: Pending First</option>
              <option value="dueDate">Sort: Due Date</option>
              <option value="netSalary">Sort: Net Salary</option>
              <option value="name">Sort: Name</option>
            </select>
          </div>
        </div>

        {/* Status pill filter row */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-[#687789] dark:text-slate-400">Filter status:</span>
          {(['All', 'Pending', 'Processing', 'Paid'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2 py-0.5 text-[10px] font-bold rounded border transition-colors cursor-pointer ${
                statusFilter === s
                  ? s === 'All'
                    ? 'bg-[#159D96] text-white border-[#159D96]'
                    : STATUS_PILL[s as PayrollStatus] + ' ring-2 ring-offset-1 ring-[#159D96]/40'
                  : s === 'All'
                  ? 'text-[#687789] border-[#E3EAF0] dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                  : STATUS_PILL[s as PayrollStatus] + ' opacity-60 hover:opacity-100'
              }`}
            >
              {s === 'All' ? 'All Statuses' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center justify-between gap-3 bg-[#17324D] dark:bg-[#0F1B29] text-white px-4 py-3 rounded-xl shadow-xs sticky top-2 z-10">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BadgeIndianRupee className="w-4 h-4 text-emerald-300" />
            {selected.size} record{selected.size > 1 ? 's' : ''} selected
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => openPayModal(payroll.filter((p) => selected.has(p.id)))}
              className="px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold cursor-pointer"
            >
              Mark Selected as Paid
            </button>
            <button onClick={() => setSelected(new Set())} className="p-2 rounded-lg hover:bg-white/10 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F9FC] dark:bg-white/5 text-xs font-semibold text-[#687789] dark:text-slate-400 uppercase border-b border-[#E3EAF0] dark:border-white/10">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    className="cursor-pointer accent-[#159D96]"
                    aria-label="Select all unpaid"
                  />
                </th>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Net Salary</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Paid / Ref</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF0] dark:divide-white/10">
              {visible.map((p) => {
                const payable = p.status !== 'Paid';
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3.5">
                      {payable ? (
                        <input
                          type="checkbox"
                          checked={selected.has(p.id)}
                          onChange={() => toggleSelect(p.id)}
                          className="cursor-pointer accent-[#159D96]"
                          aria-label={`Select ${p.staffName}`}
                        />
                      ) : (
                        <span className="text-[#687789] dark:text-slate-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#17324D] dark:text-white">{p.staffName}</div>
                      <div className="text-[11px] text-[#687789] dark:text-slate-400">{p.employeeId} • {p.designation}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">{p.department}</td>
                    <td className="px-4 py-3.5">
                      <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">{p.employeeType}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#17324D] dark:text-white">{inr(p.netSalary)}</td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => setStatusFilter(p.status)}
                        title={`Filter by ${p.status}`}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded border cursor-pointer ${STATUS_PILL[p.status]}`}
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{p.dueDate}</td>
                    <td className="px-4 py-3.5 text-xs">
                      {p.status === 'Paid' ? (
                        <div>
                          <div className="text-emerald-600 dark:text-emerald-400 font-semibold">{p.paidDate}</div>
                          <div className="font-mono text-[10px] text-[#687789] dark:text-slate-400">{p.paymentMode} • {p.transactionRef}</div>
                        </div>
                      ) : (
                        <span className="text-[#687789] dark:text-slate-500">Not paid</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {payable ? (
                        <button
                          onClick={() => openPayModal([p])}
                          className="px-3 py-1.5 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <button
                          onClick={handleDownload}
                          title="Download payslip"
                          className="p-1.5 text-slate-500 hover:text-[#159D96] rounded-lg cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-[#687789] dark:text-slate-400 text-sm">
                    No payroll records for {month} {year} with these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pay modal (single or bulk) */}
      {payTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121F2F] rounded-xl shadow-xl w-full max-w-lg border border-[#E3EAF0] dark:border-white/10 overflow-hidden">
            <div className="p-5 border-b border-[#E3EAF0] dark:border-white/10 flex items-center justify-between bg-[#F7F9FC] dark:bg-white/5">
              <h3 className="font-bold text-base text-[#17324D] dark:text-white m-0">
                {payTarget.length > 1 ? `Mark ${payTarget.length} Records Paid` : `Record Payment — ${payTarget[0]?.staffName}`}
              </h3>
              <button onClick={() => setPayTarget(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-[#F7F9FC] dark:bg-white/5 rounded-lg p-3 text-xs text-[#687789] dark:text-slate-400">
                {payTarget.map((r) => r.staffName).join(', ')} • Total {inr(payTarget.reduce((s, r) => s + r.netSalary, 0))}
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
              <div className="text-[11px] text-[#687789] dark:text-slate-400">
                Transaction reference is auto-generated per record (PAY-YYYY-MM-####).
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E3EAF0] dark:border-white/10">
                <button
                  onClick={() => setPayTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmPay}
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
