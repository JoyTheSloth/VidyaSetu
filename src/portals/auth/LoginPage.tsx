import React, { useState } from 'react';
import { 
  Lock, Mail, Eye, EyeOff, ArrowRight, ArrowLeft, 
  Sun, Moon, Shield, Users, GraduationCap, CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';

interface LoginPageProps {
  onLoginSuccess: () => void;
  onGoHome?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onGoHome }) => {
  const { school, switchUser, theme, toggleTheme } = useApp();
  const [selectedRole, setSelectedRole] = useState<Role>('ADMIN');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const roleCredentials: Record<Role, { email: string; label: string; roleType: string }> = {
    ADMIN: { email: 'admin@bhaktivedanta.edu', label: 'Admin', roleType: 'Super Admin' },
    TEACHER: { email: 'teacher@bhaktivedanta.edu', label: 'Teacher', roleType: 'Faculty Staff' },
    STUDENT: { email: 'arjun.sharma@bhaktivedanta.edu', label: 'Student', roleType: 'Class 11 - Science' }
  };

  const [username, setUsername] = useState<string>(roleCredentials.ADMIN.email);
  const [password, setPassword] = useState<string>('••••••••••••');

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    setUsername(roleCredentials[role].email);
    setPassword('••••••••••••');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      switchUser(selectedRole);
      setIsLoading(false);
      onLoginSuccess();
    }, 350);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#FAF7F5] dark:bg-[#0F0A0C] text-slate-800 dark:text-slate-100 selection:bg-[#6B1D2F] selection:text-white transition-colors duration-200">
      
      {/* LEFT SIDE: Full-Height Institutional Brand Panel (Desktop Only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#6B1D2F] text-white p-12 lg:p-16 flex-col justify-between relative overflow-hidden">
        {/* Blended Campus Illustration */}
        <img
          src="/assets/campus_building.jpg"
          alt="Bhaktivedanta Campus"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none select-none"
        />

        {/* Top Bar: School Crest & Back to Website */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/school_logo.jpg"
              alt="School Crest"
              className="w-12 h-12 rounded-full bg-white p-0.5 object-contain shadow-md border-2 border-white/80"
            />
            <div>
              <div className="font-black text-base tracking-tight leading-none text-white">
                BHAKTIVEDANTA
              </div>
              <div className="text-[10px] text-rose-100 font-bold tracking-wider uppercase mt-1">
                MISSION HR. SEC. SCHOOL
              </div>
            </div>
          </div>

          {onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>School Website</span>
            </button>
          )}
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 my-10 lg:my-0 space-y-5 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold border border-white/20">
            <span>Vidyasetu ERP • Academic Year {school.academicYear}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white m-0">
            Unified Academic &amp; Campus Portal
          </h1>

          <p className="text-sm sm:text-base text-rose-100/90 leading-relaxed">
            Sign in to access student attendance, digital study notes, examination rosters, fee ledgers, and live transport telemetry.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              'Role-Scoped Dashboards',
              'Live Attendance & Marks',
              'Digital Fee Receipts',
              'CBSE Academic Compliance'
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs font-semibold text-rose-50">
                <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="relative z-10 text-xs text-rose-200/80 font-medium">
          © {new Date().getFullYear()} {school.name} • Affiliated to CBSE, New Delhi
        </div>
      </div>

      {/* RIGHT SIDE: Open Full-Height Login Form (Blended Maroon + Campus Bg on Mobile, Clean Ivory on Desktop) */}
      <div className="w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-12 lg:p-16 relative bg-[#6B1D2F] dark:bg-[#1A080D] lg:bg-[#FAF7F5] dark:lg:bg-[#0F0A0C] text-white lg:text-slate-900 dark:lg:text-white overflow-hidden transition-colors duration-200">
        {/* Mobile-only Blended Campus Background */}
        <img
          src="/assets/campus_building.jpg"
          alt=""
          aria-hidden="true"
          className="lg:hidden absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity pointer-events-none select-none"
        />

        {/* Top Bar: Mobile Crest + Theme Toggle */}
        <div className="relative z-10 flex items-center justify-between lg:justify-end">
          <div className="flex lg:hidden items-center gap-2.5">
            <img
              src="/assets/school_logo.jpg"
              alt="School Crest"
              className="w-10 h-10 rounded-full bg-white p-0.5 object-contain shadow-sm"
            />
            <div>
              <div className="text-xs font-black tracking-tight text-white">BHAKTIVEDANTA</div>
              <div className="text-[9px] text-rose-100 font-bold uppercase tracking-wider">Vidyasetu ERP</div>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="p-2.5 rounded-xl bg-white dark:bg-[#1A1114] border border-rose-100 dark:border-[#2E1A20] text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-white/10 transition-colors cursor-pointer shadow-2xs"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Centered Open Form Column */}
        <div className="relative z-10 w-full max-w-md mx-auto my-auto py-8 space-y-6">
          <div>
            <div className="lg:hidden text-[10px] font-bold uppercase tracking-widest text-rose-200 mb-1">
              PORTAL AUTHENTICATION
            </div>
            <h2 className="text-3xl font-black text-white lg:text-slate-900 dark:lg:text-white tracking-tight m-0">
              Sign In
            </h2>
            <p className="text-xs sm:text-sm text-rose-100/90 lg:text-slate-500 dark:lg:text-slate-400 mt-1.5">
              Select your institutional role and enter your credentials.
            </p>
          </div>

          {/* Sleek Segmented Role Switcher */}
          <div className="grid grid-cols-3 gap-2 lg:p-1.5 lg:rounded-2xl lg:bg-white dark:lg:bg-[#1A1114] lg:border lg:border-rose-100 dark:lg:border-[#2E1A20] lg:shadow-2xs">
            {([
              { role: 'ADMIN' as Role, label: 'Admin', icon: Shield, iconColor: 'text-amber-500' },
              { role: 'TEACHER' as Role, label: 'Teacher', icon: Users, iconColor: 'text-emerald-500' },
              { role: 'STUDENT' as Role, label: 'Student', icon: GraduationCap, iconColor: 'text-indigo-500' },
            ]).map(({ role, label, icon: Icon, iconColor }) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSelect(role)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#6B1D2F] lg:bg-[#6B1D2F] lg:text-white shadow-sm'
                      : 'bg-white/15 text-white border border-white/25 lg:border-0 lg:bg-transparent lg:text-slate-600 dark:lg:text-slate-300'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'lg:text-white ' + iconColor : iconColor}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-rose-100 lg:text-slate-700 dark:lg:text-slate-300 block">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-rose-200 lg:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/15 border border-white/25 text-white placeholder-rose-200/70 lg:bg-white dark:lg:bg-[#1A1114] lg:border-rose-100 dark:lg:border-[#2E1A20] text-sm lg:text-slate-900 dark:lg:text-white focus:outline-none focus:ring-2 focus:ring-white lg:focus:ring-[#6B1D2F]"
                  placeholder="name@bhaktivedanta.edu"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-rose-100 lg:text-slate-700 dark:lg:text-slate-300 block">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-rose-200 lg:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-white/15 border border-white/25 text-white placeholder-rose-200/70 lg:bg-white dark:lg:bg-[#1A1114] lg:border-rose-100 dark:lg:border-[#2E1A20] text-sm lg:text-slate-900 dark:lg:text-white focus:outline-none focus:ring-2 focus:ring-white lg:focus:ring-[#6B1D2F]"
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-rose-200 lg:text-slate-400 hover:text-white lg:hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-rose-100 lg:text-slate-600 dark:lg:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/40 lg:border-slate-300 text-[#6B1D2F] focus:ring-[#6B1D2F]"
                />
                <span>Keep me signed in</span>
              </label>
              <span className="text-white lg:text-[#6B1D2F] dark:lg:text-rose-400 font-semibold">
                {roleCredentials[selectedRole].roleType}
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl bg-white text-[#6B1D2F] hover:bg-rose-50 lg:bg-[#6B1D2F] lg:hover:bg-[#541524] lg:text-white font-bold text-sm shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{isLoading ? 'Signing in...' : 'Enter Portal'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>

        <div className="text-center text-xs text-slate-400 dark:text-slate-500">
          Secured by Vidyasetu Institutional Access Control
        </div>
      </div>
    </div>
  );
};
