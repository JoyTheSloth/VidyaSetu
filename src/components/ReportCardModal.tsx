import React, { useState } from 'react';
import { 
  ArrowLeft, Info, ChevronDown, Download
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ReportCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentNameOverride?: string;
}

export const ReportCardModal: React.FC<ReportCardModalProps> = ({
  isOpen,
  onClose,
  studentNameOverride
}) => {
  const { currentUser, showToast } = useApp();
  const activeStudent = studentNameOverride || currentUser.name || 'Shrestho Paul';
  const [selectedClass, setSelectedClass] = useState<string>('Class IX');
  const [selectedExam, setSelectedExam] = useState<string>('no_exams');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0E1E31] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col min-h-[460px] max-h-[92vh]">
        
        {/* Header Matching Screenshot 05 */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="hidden md:block p-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-700 dark:text-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-base sm:text-lg font-extrabold text-[#002B66] dark:text-white m-0">
              Report Card
            </h2>
          </div>

          {/* Green Student Pill Badge */}
          <div className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-xs">
            {activeStudent}
          </div>
        </div>

        {/* Filter Dropdowns Matching Screenshot 05 */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-white/10 grid grid-cols-2 gap-3 bg-slate-50/50 dark:bg-black/20">
          {/* Class Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full appearance-none px-3.5 py-2.5 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-extrabold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-2xs"
            >
              <option value="Class IX">Class IX</option>
              <option value="Class X">Class X</option>
              <option value="Class XI">Class XI</option>
              <option value="Class XII">Class XII</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          </div>

          {/* Exam Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="w-full appearance-none px-3.5 py-2.5 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-extrabold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-2xs"
            >
              <option value="no_exams">No Exams Available</option>
              <option value="mid_term">Mid-Term Examination 2026</option>
              <option value="periodic_1">Periodic Test 1</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          </div>
        </div>

        {/* Body: Matching Screenshot 05 Empty State OR Results */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center">
          {selectedExam === 'no_exams' ? (
            <div className="space-y-4 max-w-xs mx-auto animate-fade-in">
              {/* Big Circular Info Icon Matching Screenshot 05 */}
              <div className="w-20 h-20 rounded-full border-4 border-slate-300 dark:border-slate-600 flex items-center justify-center mx-auto text-slate-400 dark:text-slate-500">
                <Info className="w-10 h-10 stroke-[2.5]" />
              </div>

              {/* Exact Text from Screenshot 05 */}
              <div className="text-sm font-bold text-slate-600 dark:text-slate-300">
                No exams are available for the selected class.
              </div>
              <p className="text-xs text-slate-400">
                Results will appear here automatically once evaluated by your faculty and approved by the Academic Council.
              </p>
            </div>
          ) : (
            <div className="w-full space-y-4 animate-fade-in text-left">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 flex items-center justify-between">
                <div>
                  <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                    Mid-Term Examination 2026
                  </div>
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Total: 462 / 500 (92.4%) • Grade: A1
                  </div>
                </div>
                <button
                  onClick={() => showToast('Full Marksheet downloaded as PDF', 'success')}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>

              {/* Subject Breakdown */}
              <div className="space-y-2">
                {[
                  { subject: 'Mathematics', marks: 95, max: 100, grade: 'A1' },
                  { subject: 'Science', marks: 92, max: 100, grade: 'A1' },
                  { subject: 'English', marks: 89, max: 100, grade: 'A2' },
                  { subject: 'Social Studies', marks: 94, max: 100, grade: 'A1' },
                  { subject: 'Computer Applications', marks: 92, max: 100, grade: 'A1' },
                ].map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-white">{item.subject}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{item.marks} / {item.max}</span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-black text-[10px]">
                        {item.grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

