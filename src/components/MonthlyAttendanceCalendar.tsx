import React, { useState } from 'react';
import { 
  ChevronLeft, ChevronRight, Download,
  ArrowLeft, Check, ChevronDown
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface MonthlyAttendanceCalendarProps {
  onBack?: () => void;
  studentNameOverride?: string;
  isModal?: boolean;
}

export const MonthlyAttendanceCalendar: React.FC<MonthlyAttendanceCalendarProps> = ({
  onBack,
  studentNameOverride,
  isModal = false
}) => {
  const { currentUser, showToast } = useApp();
  
  // Current view month & year state (default to October 2026 to match reference exactly)
  const [selectedMonth, setSelectedMonth] = useState<number>(9); // 0-indexed: 9 = October
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedDayDetail, setSelectedDayDetail] = useState<number | null>(16);

  // Available students to toggle (e.g. Shrestho Paul)
  const studentDisplayName = studentNameOverride || currentUser.name || 'Shrestho Paul';
  const [activeStudent, setActiveStudent] = useState<string>(studentDisplayName);
  const [showStudentPicker, setShowStudentPicker] = useState<boolean>(false);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper for prev / next month
  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(y => y - 1);
    } else {
      setSelectedMonth(m => m - 1);
    }
    setSelectedDayDetail(null);
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(y => y + 1);
    } else {
      setSelectedMonth(m => m + 1);
    }
    setSelectedDayDetail(null);
  };

  // Specific attendance patterns matching October 2026 in Screenshot 02:
  // Green (Present): 1, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 27, 28, 29, 30
  // Red (Absent): 2, 15, 17, 19, 20, 21, 22, 23, 24, 26, 31
  // Blue (Sunday/Holiday): 4, 11, 18, 25
  const getDayStatus = (day: number, month: number, year: number, dayOfWeek: number) => {
    // Sunday is always Holiday/Sunday (dayOfWeek === 0)
    if (dayOfWeek === 0) return 'holiday';

    if (year === 2026 && month === 9) { // October 2026
      const absentDays = [2, 15, 17, 19, 20, 21, 22, 23, 24, 26, 31];
      if (absentDays.includes(day)) return 'absent';
      return 'present';
    }

    if (year === 2026 && month === 10) { // November 2026
      if (day === 1) return 'holiday'; // Sunday
      if (day === 2) return 'present';
      if (dayOfWeek === 6) return 'holiday'; // 2nd saturday
      return 'future';
    }

    // Default heuristic for other months
    if (dayOfWeek === 0) return 'holiday';
    if (day % 7 === 2) return 'absent';
    return 'present';
  };

  // Build calendar matrix
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(selectedYear, selectedMonth, 1).getDay(); // 0 = Sunday
  const daysInPrevMonth = new Date(selectedYear, selectedMonth, 0).getDate();

  // Calendar cells
  const cells: {
    day: number;
    month: number;
    year: number;
    isCurrentMonth: boolean;
    dayOfWeek: number;
    status: 'present' | 'absent' | 'holiday' | 'future';
  }[] = [];

  // Previous month trailing days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const dow = (firstDayOfWeek - 1 - i) % 7;
    cells.push({
      day: d,
      month: selectedMonth - 1,
      year: selectedYear,
      isCurrentMonth: false,
      dayOfWeek: dow,
      status: 'future'
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dow = (firstDayOfWeek + d - 1) % 7;
    cells.push({
      day: d,
      month: selectedMonth,
      year: selectedYear,
      isCurrentMonth: true,
      dayOfWeek: dow,
      status: getDayStatus(d, selectedMonth, selectedYear, dow)
    });
  }

  // Next month leading days to complete full grid (multiple of 7)
  const remaining = (7 - (cells.length % 7)) % 7;
  for (let d = 1; d <= remaining; d++) {
    const dow = (cells.length) % 7;
    cells.push({
      day: d,
      month: selectedMonth + 1,
      year: selectedYear,
      isCurrentMonth: false,
      dayOfWeek: dow,
      status: 'future'
    });
  }

  // Calculated stats for current month
  const currentMonthCells = cells.filter(c => c.isCurrentMonth);
  const totalPresent = currentMonthCells.filter(c => c.status === 'present').length;
  const totalAbsent = currentMonthCells.filter(c => c.status === 'absent').length;
  const totalWorking = totalPresent + totalAbsent;
  const attendanceRate = totalWorking > 0 ? Math.round((totalPresent / totalWorking) * 100) : 0;

  return (
    <div className={`w-full max-w-xl mx-auto bg-white dark:bg-[#0E1E31] rounded-3xl shadow-xl border border-slate-200/90 dark:border-white/10 overflow-hidden ${
      isModal ? 'p-0' : 'p-3 sm:p-5'
    }`}>
      
      {/* 1. Header with Back button, "Attendance" & Student Badge Pill (Matching Screenshot 02) */}
      <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-white/10">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="hidden md:block p-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-700 dark:text-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <h2 className="text-lg sm:text-xl font-extrabold text-[#002B66] dark:text-white m-0">
            Attendance
          </h2>
        </div>

        {/* Green Student Pill Badge (Matching Screenshot 02: "Shrestho Paul") */}
        <div className="relative">
          <button
            onClick={() => setShowStudentPicker(!showStudentPicker)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <span>{activeStudent}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {showStudentPicker && (
            <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#0B1523] rounded-2xl shadow-xl border border-slate-200 dark:border-white/10 py-1.5 z-30 animate-fade-in">
              {['Shrestho Paul', 'Anoop Awasthi', 'Sneha Paul'].map(name => (
                <button
                  key={name}
                  onClick={() => {
                    setActiveStudent(name);
                    setShowStudentPicker(false);
                    showToast(`Switched student to ${name}`, 'info');
                  }}
                  className={`w-full px-3 py-2 text-left text-xs font-bold transition-colors flex items-center justify-between ${
                    activeStudent === name
                      ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <span>{name}</span>
                  {activeStudent === name && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        
        {/* 2. Month Selector Navigation with Dropdown (e.g. < October 2026 >) */}
        <div className="flex items-center justify-between px-2">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Previous Month"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5 text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400">
            <span>{months[selectedMonth]} {selectedYear}</span>
            <ChevronDown className="w-4 h-4 stroke-[2.5]" />
          </div>

          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Next Month"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* 3. Calendar Grid Table */}
        <div className="border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-black/20 shadow-xs">
          
          {/* Day of Week Row (S M T W T F S) */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-center text-xs font-black text-slate-700 dark:text-slate-300 py-2.5">
            <div>S</div>
            <div>M</div>
            <div>T</div>
            <div>W</div>
            <div>T</div>
            <div>F</div>
            <div>S</div>
          </div>

          {/* Calendar Cells Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-white/10">
            {cells.map((cell, idx) => {
              if (!cell.isCurrentMonth) {
                return (
                  <div 
                    key={idx} 
                    className="h-11 sm:h-12 flex items-center justify-center text-xs font-semibold text-slate-300 dark:text-slate-600 bg-slate-50/30 dark:bg-transparent select-none"
                  >
                    {cell.day}
                  </div>
                );
              }

              // Color classes matching reference screenshots:
              // Green: #00A859 / bg-emerald-600
              // Red: #E52E2E / bg-rose-600
              // Blue: #2563EB / bg-blue-600
              let bgStyle = 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200';
              if (cell.status === 'present') {
                bgStyle = 'bg-emerald-600 text-white font-black hover:bg-emerald-500 shadow-xs';
              } else if (cell.status === 'absent') {
                bgStyle = 'bg-rose-600 text-white font-black hover:bg-rose-500 shadow-xs';
              } else if (cell.status === 'holiday') {
                bgStyle = 'bg-blue-600 text-white font-black hover:bg-blue-500 shadow-xs';
              }

              const isSelected = selectedDayDetail === cell.day;

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDayDetail(cell.day)}
                  className={`h-11 sm:h-12 flex items-center justify-center text-xs transition-all relative cursor-pointer active:scale-95 ${bgStyle} ${
                    isSelected ? 'ring-3 ring-amber-400 z-10 scale-[1.03]' : ''
                  }`}
                >
                  <span>{cell.day}</span>
                </button>
              );
            })}
          </div>

        </div>

        {/* 4. Legend Matching Screenshot 02 & 03: Green Present, Red Absent, Blue Holiday/Sunday */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 pt-2 pb-1 text-xs font-bold text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-emerald-600 shadow-xs" />
            <span>Present</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-rose-600 shadow-xs" />
            <span>Absent</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-blue-600 shadow-xs" />
            <span>Holiday/Sunday</span>
          </div>
        </div>

        {/* 5. Quick Analytics Summary Pills */}
        <div className="grid grid-cols-4 gap-2 pt-2 text-center">
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Working</div>
            <div className="text-base font-black text-slate-800 dark:text-white mt-0.5">{totalWorking} Days</div>
          </div>
          <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase">Present</div>
            <div className="text-base font-black text-emerald-700 dark:text-emerald-300 mt-0.5">{totalPresent} Days</div>
          </div>
          <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40">
            <div className="text-[10px] text-rose-600 dark:text-rose-400 font-bold uppercase">Absent</div>
            <div className="text-base font-black text-rose-700 dark:text-rose-300 mt-0.5">{totalAbsent} Days</div>
          </div>
          <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40">
            <div className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase">Rate</div>
            <div className="text-base font-black text-blue-700 dark:text-blue-300 mt-0.5">{attendanceRate}%</div>
          </div>
        </div>

        {/* 6. Selected Day Details Popover card */}
        {selectedDayDetail && (
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-xs">
                {selectedDayDetail}
              </div>
              <div>
                <div className="font-extrabold text-xs text-slate-900 dark:text-white">
                  {months[selectedMonth]} {selectedDayDetail}, {selectedYear}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Punch-in: 07:46 AM • Punch-out: 02:15 PM • RFID Gate #2
                </div>
              </div>
            </div>

            <button
              onClick={() => showToast(`Day record exported for ${months[selectedMonth]} ${selectedDayDetail}`, 'success')}
              className="p-2 rounded-xl bg-white dark:bg-white/10 hover:bg-slate-100 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Download Day Log"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

