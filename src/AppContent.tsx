import React, { useState, lazy, Suspense } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { useApp } from './context/AppContext';
import { LoginPage } from './portals/auth/LoginPage';
import { MobilePortalView } from './portals/MobilePortalView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Toaster } from './components/common/Toaster';
import { Role } from './types';

// Lazy Loaded Admin Views
const AdminDashboard = lazy(() => import('./portals/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const StudentDirectory = lazy(() => import('./portals/admin/StudentDirectory').then(m => ({ default: m.StudentDirectory })));
const TeacherDirectory = lazy(() => import('./portals/admin/TeacherDirectory').then(m => ({ default: m.TeacherDirectory })));
const ExamManagement = lazy(() => import('./portals/admin/ExamManagement').then(m => ({ default: m.ExamManagement })));
const TimetableView = lazy(() => import('./portals/admin/TimetableView').then(m => ({ default: m.TimetableView })));
const AnnouncementsView = lazy(() => import('./portals/admin/AnnouncementsView').then(m => ({ default: m.AnnouncementsView })));
const SchoolSettingsView = lazy(() => import('./portals/admin/SchoolSettingsView').then(m => ({ default: m.SchoolSettingsView })));
const PayrollManagement = lazy(() => import('./portals/admin/PayrollManagement').then(m => ({ default: m.PayrollManagement })));
const PendingPayments = lazy(() => import('./portals/admin/PendingPayments').then(m => ({ default: m.PendingPayments })));
const LeaveManagement = lazy(() => import('./portals/admin/LeaveManagement').then(m => ({ default: m.LeaveManagement })));

// Lazy Loaded Teacher Views
const TeacherAttendance = lazy(() => import('./portals/teacher/TeacherAttendance').then(m => ({ default: m.TeacherAttendance })));
const TeacherHomework = lazy(() => import('./portals/teacher/TeacherHomework').then(m => ({ default: m.TeacherHomework })));
const TeacherLeave = lazy(() => import('./portals/teacher/TeacherLeave').then(m => ({ default: m.TeacherLeave })));
const TeacherDashboard = lazy(() => import('./portals/teacher/TeacherDashboard').then(m => ({ default: m.TeacherDashboard })));

// Lazy Loaded Student Views
const StudentDashboard = lazy(() => import('./portals/student/StudentDashboard').then(m => ({ default: m.StudentDashboard })));
const VanTrackingView = lazy(() => import('./portals/student/VanTrackingView').then(m => ({ default: m.VanTrackingView })));

// Lazy Loaded Shared Common Views
const StudyNotesView = lazy(() => import('./portals/common/StudyNotesView').then(m => ({ default: m.StudyNotesView })));
const ChatView = lazy(() => import('./portals/common/ChatView').then(m => ({ default: m.ChatView })));
const EditProfileView = lazy(() => import('./portals/common/EditProfileView').then(m => ({ default: m.EditProfileView })));

// Elegant Loading Skeleton Component for Suspense
const PortalLoadingSkeleton: React.FC = () => (
  <div className="p-6 space-y-6 animate-pulse">
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
        <div className="h-4 w-72 bg-slate-100 dark:bg-slate-850 rounded-md"></div>
      </div>
      <div className="h-9 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="h-28 bg-slate-200/80 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-white/5"></div>
      ))}
    </div>
    <div className="h-72 bg-slate-200/70 dark:bg-slate-800/70 rounded-xl border border-slate-200/60 dark:border-white/5"></div>
  </div>
);

const LANDING_URL = import.meta.env.VITE_LANDING_URL || 'http://localhost:5173';

export const AppContent: React.FC = () => {
  const { currentUser, switchUser } = useApp();
  // Flow states: 'login' | 'portal'
  const [viewState, setViewState] = useState<'login' | 'portal'>('login');
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Check URL params for role switch on mount (e.g. from landing page ?role=STUDENT)
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role')?.toUpperCase() as Role | undefined;
    if (roleParam && ['ADMIN', 'TEACHER', 'STUDENT'].includes(roleParam)) {
      switchUser(roleParam);
      setViewState('portal');
    }
  }, []);

  // Sync default tab when user switches role - set to dashboard home hub
  React.useEffect(() => {
    setCurrentTab('dashboard');
  }, [currentUser.role]);

  // Navigate back to the standalone school landing website
  const handleGoToLanding = () => {
    window.location.href = LANDING_URL;
  };

  // Render LoginPage if explicitly requested
  if (viewState === 'login') {
    return (
      <LoginPage 
        onLoginSuccess={() => setViewState('portal')} 
        onGoHome={handleGoToLanding}
      />
    );
  }

  const getPageTitle = () => {
    switch (currentTab) {
      case 'dashboard': return 'School Executive Overview';
      case 'students': return 'Student Directory & Admissions';
      case 'teachers': return 'Faculty Staff & Teaching Assignments';
      case 'attendance': return 'Institutional Attendance Records';
      case 'academics': return 'Examinations & Marks Approval';
      case 'timetable': return 'Master Timetable & Period Allocation';
      case 'payroll': return 'Payroll & Salary Disbursement';
      case 'pending_payments': return 'Pending Staff Payments';
      case 'leave': return 'Leave Applications & Approvals';
      case 'chat': return 'Messages & Conversations';
      case 'announcements': return 'School Circulars & Notice Board';
      case 'settings': return 'School Tenant Configuration';
      case 'teacher_dashboard':
      case 'teacher_attendance': return 'Daily Class Attendance';
      case 'teacher_homework': return 'Homework & Class Assignments';
      case 'teacher_marks': return 'Examinations & Results Roster';
      case 'teacher_schedule': return 'Faculty Teaching Schedule';
      case 'teacher_leave': return 'My Leave Applications';
      case 'student_dashboard': return 'Student Academic Hub';
      case 'student_homework': return 'Assigned Homework & Submissions';
      case 'student_results': return 'Published Exam Reports';
      case 'student_attendance': return 'My Attendance Record';
      case 'student_timetable': return 'Class Timetable Schedule';
      case 'student_fees': return 'Fee Statement & Installments';
      case 'van_location': return 'School Van Live GPS Tracking';
      case 'safe_pick': return 'Safe Pick Verification';
      case 'edit_profile': return 'Profile & Account Settings';
      default: return 'Vidyasetu Management System';
    }
  };

  const renderContent = () => {
    if (currentTab === 'edit_profile') {
      return <EditProfileView onBack={() => setCurrentTab('dashboard')} />;
    }

    // Admin Views
    if (currentUser.role === 'ADMIN') {
      if (currentTab === 'students') return <StudentDirectory />;
      if (currentTab === 'teachers') return <TeacherDirectory />;
      if (currentTab === 'academics') return <ExamManagement />;
      if (currentTab === 'timetable') return <TimetableView />;
      if (currentTab === 'payroll') return <PayrollManagement />;
      if (currentTab === 'pending_payments') return <PendingPayments />;
      if (currentTab === 'leave') return <LeaveManagement />;
      if (currentTab === 'chat') return <ChatView />;
      if (currentTab === 'announcements') return <AnnouncementsView />;
      if (currentTab === 'settings') return <SchoolSettingsView />;
      if (currentTab === 'attendance') return <TeacherAttendance />;
      return <AdminDashboard onNavigate={(tab) => setCurrentTab(tab)} />;
    }

    // Teacher Views
    if (currentUser.role === 'TEACHER') {
      if (currentTab === 'teacher_attendance') return <TeacherAttendance />;
      if (currentTab === 'teacher_homework') return <TeacherHomework />;
      if (currentTab === 'teacher_materials' || currentTab === 'materials') return <StudyNotesView />;
      if (currentTab === 'teacher_marks') return <ExamManagement role="TEACHER" />;
      if (currentTab === 'teacher_schedule') return <TimetableView role="TEACHER" />;
      if (currentTab === 'teacher_leave') return <TeacherLeave />;
      if (currentTab === 'chat') return <ChatView />;
      if (currentTab === 'announcements') return <AnnouncementsView />;
      if (currentTab === 'dashboard') return <TeacherDashboard onNavigate={(tab) => setCurrentTab(tab)} />;
      return <TeacherDashboard onNavigate={(tab) => setCurrentTab(tab)} />;
    }

    // Student Views
    if (currentUser.role === 'STUDENT') {
      if (currentTab === 'van_location') return <VanTrackingView defaultTab="tracking" onBack={() => setCurrentTab('dashboard')} />;
      if (currentTab === 'safe_pick') return <VanTrackingView defaultTab="safe_pick" onBack={() => setCurrentTab('dashboard')} />;
      if (currentTab === 'materials' || currentTab === 'teacher_materials') return <StudyNotesView />;
      if (currentTab === 'chat') return <ChatView />;
      if (currentTab === 'announcements') return <AnnouncementsView />;
      if (currentTab === 'student_timetable') return <TimetableView role="STUDENT" />;
      if (currentTab === 'student_homework') return <StudentDashboard onNavigate={(tab) => setCurrentTab(tab)} view="homework" />;
      if (currentTab === 'student_attendance') return <StudentDashboard onNavigate={(tab) => setCurrentTab(tab)} view="attendance" />;
      if (currentTab === 'student_results') return <StudentDashboard onNavigate={(tab) => setCurrentTab(tab)} view="results" />;
      if (currentTab === 'student_fees') return <StudentDashboard onNavigate={(tab) => setCurrentTab(tab)} view="fees" />;
      if (currentTab === 'dashboard') return <StudentDashboard onNavigate={(tab) => setCurrentTab(tab)} />;
      return <StudentDashboard onNavigate={(tab) => setCurrentTab(tab)} />;
    }

    return <AdminDashboard onNavigate={(tab) => setCurrentTab(tab)} />;
  };

  return (
    <div className="flex min-h-screen bg-[#FAF7F5] dark:bg-[#0F0A0C] text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Role-based persistent Sidebar with mobile overlay support */}
      <Sidebar 
        currentTab={currentTab} 
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          setIsMobileMenuOpen(false); // Close drawer on mobile after selection
        }} 
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onGoHome={handleGoToLanding}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* On mobile, when on dashboard, MobilePortalView renders its own top hero header.
            When navigating to sub-pages or on desktop, render the standard Topbar with Back-to-Hub button */}
        <div className={currentTab === 'dashboard' ? 'hidden md:block' : 'block'}>
          <Topbar 
            pageTitle={getPageTitle()} 
            onLogout={() => setViewState('login')} 
            onGoHome={handleGoToLanding}
            onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
            onBackToPortalHome={currentTab !== 'dashboard' ? () => setCurrentTab('dashboard') : undefined}
          />
        </div>

        {/* 1. Mobile Phone UI View (exact match to Picture 2 reference design) */}
        {currentTab === 'dashboard' && (
          <div className="md:hidden pb-24">
            <MobilePortalView 
              onNavigate={(tab) => setCurrentTab(tab)}
              onGoHome={handleGoToLanding}
              onToggleSidebar={() => setIsMobileMenuOpen(prev => !prev)}
            />
          </div>
        )}

        {/* 2. Desktop Dashboard OR Sub-View on Mobile */}
        <main className={`flex-1 ${currentTab === 'dashboard' ? 'hidden md:block' : 'block'} p-4 sm:p-6 lg:p-8 pb-32 md:pb-8 w-full`}>
          <Suspense fallback={<PortalLoadingSkeleton />}>
            {renderContent()}
          </Suspense>
        </main>

        {/* 3. Floating Mobile Bottom Navigation Bar - Visible across all portal views on mobile */}
        <div className="md:hidden">
          <MobileBottomNav 
            currentTab={currentTab}
            role={currentUser.role}
            onNavigate={(tab) => setCurrentTab(tab)}
          />
        </div>
      </div>

      {/* Global toast / confirmation feedback for save & status actions */}
      <Toaster />
    </div>
  );
};
