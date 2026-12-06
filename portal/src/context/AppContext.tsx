import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, School, Student, Teacher, AttendanceRecord, 
  Homework, Exam, ExamResult, TimetableSlot, Announcement, StudyNote,
  PayrollRecord, StaffAttendanceRecord, LeaveApplication, Conversation, ChatMessage, Role
} from '../types';
import { 
  DEMO_USERS, INITIAL_SCHOOL, INITIAL_STUDENTS, INITIAL_TEACHERS, 
  INITIAL_ATTENDANCE, INITIAL_HOMEWORK, INITIAL_EXAMS, INITIAL_RESULTS, 
  INITIAL_TIMETABLE, INITIAL_ANNOUNCEMENTS, INITIAL_STUDY_NOTES,
  INITIAL_PAYROLL, INITIAL_STAFF_ATTENDANCE, INITIAL_LEAVE_APPLICATIONS,
  INITIAL_CONVERSATIONS
} from '../mockData';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  currentUser: User;
  switchUser: (role: 'ADMIN' | 'TEACHER' | 'STUDENT') => void;
  updateCurrentUser: (updated: Partial<User>) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  school: School;
  updateSchool: (data: Partial<School>) => void;
  students: Student[];
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (id: string, student: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  teachers: Teacher[];
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (id: string, teacher: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  attendance: AttendanceRecord[];
  recordAttendance: (records: AttendanceRecord[]) => void;
  homework: Homework[];
  addHomework: (hw: Omit<Homework, 'id' | 'submissionCount'>) => void;
  exams: Exam[];
  results: ExamResult[];
  addExam: (exam: Omit<Exam, 'id'>) => string;
  updateExam: (id: string, exam: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  saveMarks: (records: Array<Omit<ExamResult, 'id'>>) => void;
  publishExam: (examId: string) => void;
  timetable: TimetableSlot[];
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  updateTimetableSlot: (id: string, slot: Partial<TimetableSlot>) => void;
  deleteTimetableSlot: (id: string) => void;
  announcements: Announcement[];
  addAnnouncement: (ann: Omit<Announcement, 'id'>) => void;
  deleteAnnouncement: (id: string) => void;
  studyNotes: StudyNote[];
  addStudyNote: (note: Omit<StudyNote, 'id' | 'downloadCount'>) => void;
  payroll: PayrollRecord[];
  markPayrollPaid: (id: string, paidDate: string, paymentMode: string, transactionRef: string) => void;
  staffAttendance: StaffAttendanceRecord[];
  recordStaffAttendance: (records: StaffAttendanceRecord[]) => void;
  leaveApplications: LeaveApplication[];
  applyLeave: (leave: Omit<LeaveApplication, 'id'>) => void;
  approveLeave: (id: string, reviewedBy: string, reviewNote?: string) => void;
  rejectLeave: (id: string, reviewedBy: string, reviewNote?: string) => void;
  conversations: Conversation[];
  sendMessage: (conversationId: string, senderId: string, senderName: string, senderRole: Role, text: string) => void;
  toast: ToastMessage | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Current user / active portal
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('vidyasetu_user');
    return saved ? JSON.parse(saved) : DEMO_USERS[0]; // Admin by default
  });

  // Theme state ('light' | 'dark')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('vidyasetu_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('vidyasetu_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const [school, setSchool] = useState<School>(INITIAL_SCHOOL);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [homework, setHomework] = useState<Homework[]>(INITIAL_HOMEWORK);
  const [exams, setExams] = useState<Exam[]>(INITIAL_EXAMS);
  const [results, setResults] = useState<ExamResult[]>(INITIAL_RESULTS);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(INITIAL_TIMETABLE);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [studyNotes, setStudyNotes] = useState<StudyNote[]>(INITIAL_STUDY_NOTES);
  const [payroll, setPayroll] = useState<PayrollRecord[]>(INITIAL_PAYROLL);
  const [staffAttendance, setStaffAttendance] = useState<StaffAttendanceRecord[]>(INITIAL_STAFF_ATTENDANCE);
  const [leaveApplications, setLeaveApplications] = useState<LeaveApplication[]>(INITIAL_LEAVE_APPLICATIONS);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ id: Date.now(), message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    localStorage.setItem('vidyasetu_user', JSON.stringify(currentUser));
  }, [currentUser]);

  const switchUser = (role: 'ADMIN' | 'TEACHER' | 'STUDENT') => {
    const target = DEMO_USERS.find(u => u.role === role);
    if (target) {
      setCurrentUser(target);
    }
  };

  const updateCurrentUser = (updated: Partial<User>) => {
    setCurrentUser(prev => {
      const merged = {
        ...prev,
        ...updated,
        details: {
          ...prev.details,
          ...(updated.details || {})
        }
      };
      return merged;
    });
  };

  const updateSchool = (data: Partial<School>) => {
    setSchool(prev => ({ ...prev, ...data }));
  };

  const addStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...studentData,
      id: `std_${Date.now()}`
    };
    setStudents(prev => [newStudent, ...prev]);
  };

  const updateStudent = (id: string, updatedFields: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updatedFields } : s));
  };

  const deleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const addTeacher = (teacherData: Omit<Teacher, 'id'>) => {
    const newTeacher: Teacher = {
      ...teacherData,
      id: `tch_${Date.now()}`
    };
    setTeachers(prev => [newTeacher, ...prev]);
  };

  const updateTeacher = (id: string, updatedFields: Partial<Teacher>) => {
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
  };

  const deleteTeacher = (id: string) => {
    setTeachers(prev => prev.filter(t => t.id !== id));
  };

  const recordAttendance = (newRecords: AttendanceRecord[]) => {
    setAttendance(prev => {
      // A record is uniquely identified by student + date + period, where an
      // absent period is the full-day roll-call. Keying without period let a
      // single-period save delete that day's full-day row and its other periods.
      const keyOf = (r: AttendanceRecord) => `${r.studentId}|${r.date}|${r.period ?? ''}`;
      const incoming = new Set(newRecords.map(keyOf));
      const filtered = prev.filter(p => !incoming.has(keyOf(p)));
      return [...newRecords, ...filtered];
    });
  };

  const addHomework = (hwData: Omit<Homework, 'id' | 'submissionCount'>) => {
    const newHw: Homework = {
      ...hwData,
      id: `hw_${Date.now()}`,
      submissionCount: 0
    };
    setHomework(prev => [newHw, ...prev]);
  };

  const addExam = (examData: Omit<Exam, 'id'>) => {
    const id = `ex_${Date.now()}`;
    setExams(prev => [...prev, { ...examData, id }]);
    return id;
  };

  const saveMarks = (records: Array<Omit<ExamResult, 'id'>>) => {
    setResults(prev => {
      const next = [...prev];
      records.forEach(r => {
        const idx = next.findIndex(p =>
          p.examId === r.examId && p.subject === r.subject &&
          (p.studentId === r.studentId || p.studentName === r.studentName)
        );
        if (idx >= 0) {
          // Preserve the existing row's identity; only update the score fields.
          next[idx] = {
            ...next[idx],
            marksObtained: r.marksObtained,
            maxMarks: r.maxMarks,
            grade: r.grade,
            isPublished: r.isPublished,
          };
        } else {
          next.push({ ...r, id: `res_${Date.now()}_${Math.floor(Math.random() * 100000)}` });
        }
      });
      return next;
    });
  };

  const publishExam = (examId: string) => {
    setExams(prev => prev.map(e => e.id === examId ? { ...e, status: 'Published' } : e));
    setResults(prev => prev.map(r => r.examId === examId ? { ...r, isPublished: true } : r));
  };

  const updateExam = (id: string, examData: Partial<Exam>) => {
    setExams(prev => prev.map(e => e.id === id ? { ...e, ...examData, id: e.id } : e));
  };

  const deleteExam = (id: string) => {
    setExams(prev => prev.filter(e => e.id !== id));
    setResults(prev => prev.filter(r => r.examId !== id));
  };

  const addAnnouncement = (annData: Omit<Announcement, 'id'>) => {
    const newAnn: Announcement = {
      ...annData,
      id: `ann_${Date.now()}`
    };
    setAnnouncements(prev => [newAnn, ...prev]);
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const addStudyNote = (noteData: Omit<StudyNote, 'id' | 'downloadCount'>) => {
    const newNote: StudyNote = {
      ...noteData,
      id: `note_${Date.now()}`,
      downloadCount: 0
    };
    setStudyNotes(prev => [newNote, ...prev]);
  };

  const addTimetableSlot = (slotData: Omit<TimetableSlot, 'id'>) => {
    setTimetable(prev => [...prev, { ...slotData, id: `tt_${Date.now()}` }]);
  };

  const updateTimetableSlot = (id: string, updatedFields: Partial<TimetableSlot>) => {
    setTimetable(prev => prev.map(s => s.id === id ? { ...s, ...updatedFields } : s));
  };

  const deleteTimetableSlot = (id: string) => {
    setTimetable(prev => prev.filter(s => s.id !== id));
  };

  const markPayrollPaid = (id: string, paidDate: string, paymentMode: string, transactionRef: string) => {
    setPayroll(prev => prev.map(p => p.id === id ? { ...p, status: 'Paid', paidDate, paymentMode, transactionRef } : p));
  };

  const recordStaffAttendance = (newRecords: StaffAttendanceRecord[]) => {
    setStaffAttendance(prev => {
      const filtered = prev.filter(p =>
        !newRecords.some(n => n.staffId === p.staffId && n.date === p.date)
      );
      return [...newRecords, ...filtered];
    });
  };

  const applyLeave = (leaveData: Omit<LeaveApplication, 'id'>) => {
    setLeaveApplications(prev => [{ ...leaveData, id: `lv_${Date.now()}` }, ...prev]);
  };

  const approveLeave = (id: string, reviewedBy: string, reviewNote?: string) => {
    setLeaveApplications(prev => prev.map(l => l.id === id ? { ...l, status: 'Approved', reviewedBy, reviewDate: new Date().toISOString().slice(0, 10), reviewNote } : l));
  };

  const rejectLeave = (id: string, reviewedBy: string, reviewNote?: string) => {
    setLeaveApplications(prev => prev.map(l => l.id === id ? { ...l, status: 'Rejected', reviewedBy, reviewDate: new Date().toISOString().slice(0, 10), reviewNote } : l));
  };

  const sendMessage = (conversationId: string, senderId: string, senderName: string, senderRole: Role, text: string) => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId,
      senderName,
      senderRole,
      text,
      timestamp: new Date().toISOString(),
      read: true
    };
    setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, messages: [...c.messages, newMsg] } : c));
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      switchUser,
      updateCurrentUser,
      theme,
      toggleTheme,
      school,
      updateSchool,
      students,
      addStudent,
      updateStudent,
      deleteStudent,
      teachers,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      attendance,
      recordAttendance,
      homework,
      addHomework,
      exams,
      results,
      addExam,
      updateExam,
      deleteExam,
      saveMarks,
      publishExam,
      timetable,
      addTimetableSlot,
      updateTimetableSlot,
      deleteTimetableSlot,
      announcements,
      addAnnouncement,
      deleteAnnouncement,
      studyNotes,
      addStudyNote,
      payroll,
      markPayrollPaid,
      staffAttendance,
      recordStaffAttendance,
      leaveApplications,
      applyLeave,
      approveLeave,
      rejectLeave,
      conversations,
      sendMessage,
      toast,
      showToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
