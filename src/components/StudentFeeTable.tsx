import React, { useState } from 'react';
import { CreditCard, CheckCircle2, Download, Building2, Smartphone, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FeeRow {
  id: string;
  period: string;
  feeType: string;
  amount: number;
  status: 'Paid' | 'Due' | 'Advance';
  paidDate?: string;
  txnId?: string;
}

export const StudentFeeTable: React.FC = () => {
  const { showToast } = useApp();
  const [rows, setRows] = useState<FeeRow[]>([
    { id: 'f1', period: '1st Installment (Apr – Jun 2026)', feeType: 'Tuition & Lab Fee', amount: 10665, status: 'Paid', paidDate: '15 Apr 2026', txnId: 'TXN_VS_10482' },
    { id: 'f2', period: '2nd Installment (Jul – Sep 2026)', feeType: 'Tuition & Exam Fee', amount: 10675, status: 'Paid', paidDate: '10 Jul 2026', txnId: 'TXN_VS_29104' },
    { id: 'f3', period: '3rd Installment (Oct – Dec 2026)', feeType: 'Tuition & Sports Fee', amount: 10665, status: 'Paid', paidDate: '05 Oct 2026', txnId: 'TXN_VS_39185' },
    { id: 'f4', period: '4th Installment (Jan – Mar 2027)', feeType: 'Tuition & Annual Fee', amount: 10665, status: 'Due' },
    { id: 'f5', period: 'Advance Term (Apr – Jun 2027)', feeType: 'Advance Tuition', amount: 10665, status: 'Advance' },
  ]);

  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({ f4: true });
  const [paymentMode, setPaymentMode] = useState<'upi' | 'hdfc' | 'card' | 'installment'>('upi');

  const totalPaid = rows.filter(r => r.status === 'Paid').reduce((s, r) => s + r.amount, 0);
  const totalDue = rows.filter(r => r.status === 'Due').reduce((s, r) => s + r.amount, 0);
  const selectedTotal = rows.filter(r => r.status !== 'Paid' && selectedIds[r.id]).reduce((s, r) => s + r.amount, 0);

  const toggleRow = (id: string) => {
    setSelectedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePayNow = () => {
    if (selectedTotal <= 0) {
      showToast('Please select at least one Due or Advance installment to pay.', 'error');
      return;
    }
    const modeLabel =
      paymentMode === 'upi' ? 'UPI / QR' :
      paymentMode === 'hdfc' ? 'HDFC NetBanking' :
      paymentMode === 'card' ? 'Credit / Debit Card' : 'Installment Plan';

    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    setRows(prev => prev.map(r => {
      if (r.status !== 'Paid' && selectedIds[r.id]) {
        return {
          ...r,
          status: 'Paid',
          paidDate: today,
          txnId: `TXN_VS_${Math.floor(10000 + Math.random() * 90000)}`
        };
      }
      return r;
    }));
    setSelectedIds({});
    showToast(`₹${selectedTotal.toLocaleString('en-IN')} paid successfully via ${modeLabel}!`, 'success');
  };

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight m-0">
            Fee Payments &amp; Ledger
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            View previous fee receipts, pay current dues, or pay in advance.
          </p>
        </div>
      </div>

      {/* 3-Column Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-5 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Annual Fee</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">₹42,670</div>
          <div className="text-xs text-slate-500 mt-0.5">Session 2026-2027</div>
        </div>
        <div className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-5 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Paid (Previous)</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">₹{totalPaid.toLocaleString('en-IN')}</div>
          <div className="text-xs text-slate-500 mt-0.5">{rows.filter(r => r.status === 'Paid').length} Installments Cleared</div>
        </div>
        <div className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-5 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Current Balance Due</div>
          <div className="text-2xl font-black text-[#6B1D2F] dark:text-rose-400 mt-1">₹{totalDue.toLocaleString('en-IN')}</div>
          <div className="text-xs text-slate-500 mt-0.5">{totalDue > 0 ? 'Due by 05 Jan 2027' : 'All dues cleared'}</div>
        </div>
      </div>

      {/* Fee Ledger Table */}
      <div className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-rose-100/80 dark:border-[#2E1A20] bg-[#FAF7F5] dark:bg-white/5 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-5">Select</th>
                <th className="py-3.5 px-4">Installment / Period</th>
                <th className="py-3.5 px-4">Fee Type</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Paid Date &amp; Txn ID</th>
                <th className="py-3.5 px-5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50 dark:divide-white/5 text-xs">
              {rows.map((row) => {
                const isPaid = row.status === 'Paid';
                return (
                  <tr key={row.id} className="hover:bg-rose-50/30 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-5">
                      {isPaid ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <input
                          type="checkbox"
                          checked={!!selectedIds[row.id]}
                          onChange={() => toggleRow(row.id)}
                          className="w-4 h-4 rounded border-slate-300 text-[#6B1D2F] focus:ring-[#6B1D2F] cursor-pointer"
                        />
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{row.period}</td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{row.feeType}</td>
                    <td className="py-3.5 px-4 font-black text-slate-900 dark:text-white">₹{row.amount.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        row.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : row.status === 'Due'
                          ? 'bg-rose-50 text-[#6B1D2F] dark:bg-rose-950/50 dark:text-rose-300'
                          : 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {row.paidDate ? `${row.paidDate} • ${row.txnId}` : '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {isPaid ? (
                        <button
                          onClick={() => showToast(`Downloading receipt ${row.txnId}...`, 'info')}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6B1D2F] dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Pending</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Payment Mode & Checkout Bar */}
        <div className="p-5 bg-[#FAF7F5] dark:bg-white/5 border-t border-rose-100/80 dark:border-[#2E1A20] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mr-1">Payment Method:</span>
            {[
              { id: 'upi', label: 'UPI / QR', icon: Smartphone },
              { id: 'hdfc', label: 'HDFC NetBanking', icon: Building2 },
              { id: 'card', label: 'Debit / Credit Card', icon: CreditCard },
              { id: 'installment', label: 'Pay in Installment', icon: Layers },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPaymentMode(id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                  paymentMode === id
                    ? 'bg-[#6B1D2F] text-white border-[#6B1D2F] shadow-xs'
                    : 'bg-white dark:bg-[#1A1114] text-slate-600 dark:text-slate-300 border-rose-100 dark:border-[#2E1A20] hover:border-[#6B1D2F]/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-4">
            <div className="text-right">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Selected Payable</div>
              <div className="text-lg font-black text-slate-900 dark:text-white">₹{selectedTotal.toLocaleString('en-IN')}</div>
            </div>
            <button
              type="button"
              onClick={handlePayNow}
              className="px-6 py-3 rounded-xl bg-[#6B1D2F] hover:bg-[#541524] text-white text-xs font-bold shadow-md transition-all active:scale-98 cursor-pointer"
            >
              Pay Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

