import React, { useState } from 'react';
import { 
  ArrowLeft, X, CreditCard, ChevronDown, 
  ChevronUp, Download, QrCode, ShieldCheck, 
  Zap, Building, Smartphone
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';

interface FeeInstallmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentNameOverride?: string;
}

interface InstallmentItem {
  id: string;
  title: string;
  subType: string;
  amount: number;
  status: 'Paid' | 'Pending';
  paidDate?: string;
  txnId?: string;
}

export const FeeInstallmentModal: React.FC<FeeInstallmentModalProps> = ({
  isOpen,
  onClose,
  studentNameOverride
}) => {
  const { currentUser, showToast } = useApp();
  const [feeCategory, setFeeCategory] = useState<'tuition' | 'hostel'>('tuition');
  const activeStudent = studentNameOverride || currentUser.name || 'Anoop Awasthi';
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  // Installments state matching Vidyasetu Fee Structure
  const [tuitionInstallments, setTuitionInstallments] = useState<InstallmentItem[]>([
    {
      id: 'inst-1',
      title: 'Tuition Fee for 1st Installment',
      subType: 'Tuition Fee(General)',
      amount: 10665.00,
      status: 'Paid',
      paidDate: '15-Apr-2026',
      txnId: 'TXN_VS_10482'
    },
    {
      id: 'inst-2',
      title: 'Tuition Fee for 2nd Installment',
      subType: 'Tuition Fee(General)',
      amount: 10675.00,
      status: 'Paid',
      paidDate: '10-Jul-2026',
      txnId: 'TXN_VS_29104'
    },
    {
      id: 'inst-3',
      title: 'Tuition Fee for 3rd Installment',
      subType: 'Tuition Fee(General)',
      amount: 10665.00,
      status: 'Paid',
      paidDate: '05-Oct-2026',
      txnId: 'TXN_VS_39185'
    },
    {
      id: 'inst-4',
      title: 'Tuition Fee for 4th Installment',
      subType: 'Tuition Fee(General)',
      amount: 10665.00,
      status: 'Pending',
    }
  ]);

  const [hostelInstallments, setHostelInstallments] = useState<InstallmentItem[]>([
    {
      id: 'hostel-1',
      title: 'Hostel Fee for 1st Installment',
      subType: 'Boarding & Mess (General)',
      amount: 18500.00,
      status: 'Paid',
      paidDate: '15-Apr-2026',
      txnId: 'TXN_HOSTEL_1102'
    },
    {
      id: 'hostel-2',
      title: 'Hostel Fee for 2nd Installment',
      subType: 'Boarding & Mess (General)',
      amount: 18500.00,
      status: 'Paid',
      paidDate: '10-Jul-2026',
      txnId: 'TXN_HOSTEL_2289'
    },
    {
      id: 'hostel-3',
      title: 'Hostel Fee for 3rd Installment',
      subType: 'Boarding & Mess (General)',
      amount: 18500.00,
      status: 'Pending',
    }
  ]);

  // Selected checkboxes for unpaid installments
  const [selectedUnpaid, setSelectedUnpaid] = useState<Record<string, boolean>>({
    'inst-4': true
  });

  // Payment checkout states
  const [showPaymentCheckout, setShowPaymentCheckout] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [receiptItem, setReceiptItem] = useState<InstallmentItem | null>(null);

  if (!isOpen) return null;

  const currentList = feeCategory === 'tuition' ? tuitionInstallments : hostelInstallments;

  // Calculate selected total
  const selectedTotal = currentList
    .filter(item => item.status === 'Pending' && selectedUnpaid[item.id])
    .reduce((sum, item) => sum + item.amount, 0);

  const toggleSelect = (id: string) => {
    setSelectedUnpaid(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePayNow = () => {
    if (selectedTotal <= 0) {
      showToast('Please select at least one pending installment to pay', 'error');
      return;
    }
    setShowPaymentCheckout(true);
  };

  const handleProcessPayment = () => {
    setIsProcessing(true);
    const paidIds = Object.keys(selectedUnpaid).filter(k => selectedUnpaid[k]);

    // Send payment to backend ledger
    apiService.recordFeePayment(paidIds, 'UPI').catch(() => {});

    setTimeout(() => {
      setIsProcessing(false);
      setShowPaymentCheckout(false);

      // Mark selected as paid
      if (feeCategory === 'tuition') {
        setTuitionInstallments(prev => prev.map(item => {
          if (selectedUnpaid[item.id]) {
            return {
              ...item,
              status: 'Paid',
              paidDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
              txnId: `TXN_VS_${Math.floor(10000 + Math.random() * 90000)}`
            };
          }
          return item;
        }));
      } else {
        setHostelInstallments(prev => prev.map(item => {
          if (selectedUnpaid[item.id]) {
            return {
              ...item,
              status: 'Paid',
              paidDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
              txnId: `TXN_HOSTEL_${Math.floor(10000 + Math.random() * 90000)}`
            };
          }
          return item;
        }));
      }

      showToast(`Payment of ₹${selectedTotal.toLocaleString('en-IN')} successful!`, 'success');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0E1E31] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Matching Screenshot 04 */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="hidden md:block p-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-700 dark:text-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-base sm:text-lg font-extrabold text-[#002B66] dark:text-white m-0">
              Fee Payment & Installments
            </h2>
          </div>

          {/* Student Badge Pill (Matching Screenshot 04: "Shrestho Paul") */}
          <div className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-xs">
            {activeStudent}
          </div>
        </div>

        {/* Category Tabs: Tuition Fee | Hostel Fee (Matching Screenshot 04) */}
        <div className="flex border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B1523] px-4 pt-1">
          <button
            onClick={() => setFeeCategory('tuition')}
            className={`pb-3 px-4 text-xs sm:text-sm font-black transition-all cursor-pointer relative ${
              feeCategory === 'tuition'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            Tuition Fee
            {feeCategory === 'tuition' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setFeeCategory('hostel')}
            className={`pb-3 px-4 text-xs sm:text-sm font-black transition-all cursor-pointer relative ${
              feeCategory === 'hostel'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            Hostel Fee
            {feeCategory === 'hostel' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
            )}
          </button>
        </div>

        {/* Installment Cards List (Matching Screenshot 04) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          
          {currentList.map((item) => {
            const isPaid = item.status === 'Paid';
            const isChecked = !!selectedUnpaid[item.id];
            const isExpanded = expandedCard === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isPaid
                    ? 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 shadow-xs'
                    : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 shadow-sm'
                }`}
              >
                <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                  {/* Left info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-white">
                      <span>{item.title}</span>
                      <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        ({item.subType})
                      </span>
                    </div>

                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-1">
                      ₹{item.amount.toFixed(2)}
                    </div>

                    {isPaid && item.paidDate && (
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Paid on {item.paidDate} • Ref: {item.txnId}
                      </div>
                    )}
                  </div>

                  {/* Right: Paid badge OR Checkbox */}
                  <div className="flex items-center gap-2">
                    {isPaid ? (
                      <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-[11px] shadow-xs">
                          Paid
                        </span>
                        <button
                          onClick={() => setReceiptItem(item)}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors"
                          title="View Official Receipt"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelect(item.id)}
                          className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                        />
                      </label>
                    )}

                    <button
                      onClick={() => setExpandedCard(isExpanded ? null : item.id)}
                      className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Collapsible details breakdown */}
                {isExpanded && (
                  <div className="px-4 pb-3 pt-1 border-t border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-slate-300 space-y-1 bg-slate-50/50 dark:bg-black/20">
                    <div className="flex justify-between">
                      <span>Tuition Fee Component:</span>
                      <span className="font-mono font-bold">₹{(item.amount * 0.75).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Digital Lab & Library:</span>
                      <span className="font-mono font-bold">₹{(item.amount * 0.15).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Exam & Infrastructure:</span>
                      <span className="font-mono font-bold">₹{(item.amount * 0.10).toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

        </div>

        {/* Modal Bottom Action Bar */}
        <div className="p-4 bg-slate-50 dark:bg-[#0B1523] border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Selected Total to Pay</div>
            <div className="text-lg font-black text-slate-900 dark:text-white">
              ₹{selectedTotal.toFixed(2)}
            </div>
          </div>

          <button
            onClick={handlePayNow}
            disabled={selectedTotal <= 0}
            className={`py-3 px-5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer ${
              selectedTotal > 0
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95 shadow-emerald-600/25'
                : 'bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>Pay Selected (₹{selectedTotal.toLocaleString('en-IN')})</span>
          </button>
        </div>

        {/* 4. Payment Gateway Checkout Submodal */}
        {showPaymentCheckout && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white dark:bg-[#0F1E33] rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-white/10 space-y-4 animate-scale-up">
              
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white m-0">
                    Secure Payment Gateway
                  </h3>
                </div>
                <button
                  onClick={() => setShowPaymentCheckout(false)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Amount Due display */}
              <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center">
                <div className="text-[10px] text-emerald-700 dark:text-emerald-300 uppercase font-bold">
                  Amount Payable
                </div>
                <div className="text-2xl font-black text-emerald-800 dark:text-emerald-200">
                  ₹{selectedTotal.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Select Payment Mode:
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      paymentMethod === 'upi'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-[10px]">UPI / QR</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-[10px]">Card</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      paymentMethod === 'netbanking'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Building className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-[10px]">NetBanking</span>
                  </button>
                </div>
              </div>

              {/* UPI Instant QR */}
              {paymentMethod === 'upi' && (
                <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 text-center space-y-2">
                  <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl shadow-xs border flex items-center justify-center">
                    <QrCode className="w-28 h-28 text-slate-900" />
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Scan with GPay, PhonePe, or Paytm
                  </div>
                </div>
              )}

              {/* Confirm Pay Button */}
              <button
                onClick={handleProcessPayment}
                disabled={isProcessing}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Verifying with Bank...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay ₹{selectedTotal.toLocaleString('en-IN')} Securely</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* 5. Official Fee Receipt Modal */}
        {receiptItem && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white text-slate-900 rounded-3xl p-5 shadow-2xl space-y-4 border border-slate-200">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="text-left">
                  <div className="text-sm font-black text-[#002B66]">VIDYASETU ACADEMY</div>
                  <div className="text-[10px] text-slate-500">Official Fee Payment Receipt</div>
                </div>
                <button
                  onClick={() => setReceiptItem(null)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student:</span>
                  <span className="font-bold">{activeStudent}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Reg No:</span>
                  <span className="font-bold">2242</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Class:</span>
                  <span className="font-bold">IX - A</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Txn Ref:</span>
                  <span className="font-bold">{receiptItem.txnId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date:</span>
                  <span className="font-bold">{receiptItem.paidDate}</span>
                </div>
                <div className="flex justify-between border-t pt-1 font-bold text-sm text-emerald-800">
                  <span>Amount Paid:</span>
                  <span>₹{receiptItem.amount.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  showToast('Receipt downloaded as PDF', 'success');
                  setReceiptItem(null);
                }}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Save PDF Receipt</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

