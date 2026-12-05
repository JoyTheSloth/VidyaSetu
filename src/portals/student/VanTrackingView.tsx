import React, { useState, useEffect } from 'react';
import { 
  Navigation, Phone, ShieldCheck, MapPin, 
  User, QrCode, ArrowLeft
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface VanTrackingViewProps {
  onBack?: () => void;
  defaultTab?: 'tracking' | 'safe_pick';
}

export const VanTrackingView: React.FC<VanTrackingViewProps> = ({
  onBack,
  defaultTab = 'tracking'
}) => {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'tracking' | 'safe_pick'>(defaultTab);
  const [tripType, setTripType] = useState<'morning' | 'afternoon'>('morning');
  const [isSimulatingGps, setIsSimulatingGps] = useState<boolean>(true);
  const [etaMinutes, setEtaMinutes] = useState<number>(7);
  const [currentDistance, setCurrentDistance] = useState<number>(1.8);
  const [speedKmh, setSpeedKmh] = useState<number>(26);
  const [selectedGuardian, setSelectedGuardian] = useState<string>('g1');
  const [pickupOtp] = useState<string>('4829');

  // GPS Simulation interval
  useEffect(() => {
    if (!isSimulatingGps) return;
    const interval = setInterval(() => {
      setSpeedKmh(Math.floor(22 + Math.random() * 12));
      setCurrentDistance(prev => {
        const next = +(prev - 0.1).toFixed(1);
        return next > 0.3 ? next : 1.8;
      });
      setEtaMinutes(prev => (prev > 1 ? prev - 1 : 8));
    }, 4000);
    return () => clearInterval(interval);
  }, [isSimulatingGps]);

  const stops = [
    { name: 'School Main Campus (Meitram)', time: '07:15 AM', status: 'completed' },
    { name: 'Meitram North Crossing', time: '07:28 AM', status: 'completed' },
    { name: 'Bazaar Road Junction', time: '07:38 AM', status: 'in_progress' },
    { name: 'Student Stop: Green Avenue Gate 2', time: '07:48 AM', status: 'upcoming', isStudentStop: true },
    { name: 'Lakeside Terminal', time: '08:05 AM', status: 'upcoming' },
  ];

  const guardians = [
    { id: 'g1', name: 'Joydeep Paul', relation: 'Father', phone: '+91 98765 43210', status: 'Primary Authorized' },
    { id: 'g2', name: 'Sunita Paul', relation: 'Mother', phone: '+91 98765 43211', status: 'Authorized' },
    { id: 'g3', name: 'Arjun Das', relation: 'Family Driver', phone: '+91 98765 43212', status: 'Authorized' },
  ];

  return (
    <div className="space-y-5 pb-20 sm:pb-6 relative max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="hidden md:block p-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-700 dark:text-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-[#002B66] dark:text-white m-0 tracking-tight">
                School Van Live GPS Tracking & Safe Pick
              </h2>
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                Live Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              Bus #04 • Meitram - Green Avenue Route • Reg No: MN-01-A-4482
            </p>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center bg-slate-100 dark:bg-white/10 p-1 rounded-2xl gap-1">
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'tracking'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Van Location</span>
          </button>
          <button
            onClick={() => setActiveTab('safe_pick')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'safe_pick'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Safe Pick Pass</span>
          </button>
        </div>
      </div>

      {activeTab === 'tracking' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Live Map & Radar simulation (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Trip selector */}
            <div className="flex items-center justify-between bg-slate-100 dark:bg-white/5 p-1 rounded-2xl">
              <button
                onClick={() => setTripType('morning')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  tripType === 'morning'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                🌅 Morning Trip (To School)
              </button>
              <button
                onClick={() => setTripType('afternoon')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  tripType === 'afternoon'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                🌇 Afternoon Trip (To Home)
              </button>
            </div>

            {/* Radar Card */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#061C12] via-[#0D2E1F] to-[#081810] text-white p-5 sm:p-6 border border-emerald-500/30 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-mono font-bold text-emerald-300">
                    SATELLITE TELEMETRY ACTIVE
                  </span>
                </div>
                <button
                  onClick={() => {
                    setIsSimulatingGps(!isSimulatingGps);
                    showToast(isSimulatingGps ? 'GPS Simulation Paused' : 'GPS Simulation Resumed', 'info');
                  }}
                  className="text-xs font-bold text-emerald-200 bg-white/10 px-3 py-1 rounded-xl border border-white/20 hover:bg-white/20 transition-colors cursor-pointer"
                >
                  {isSimulatingGps ? 'Pause GPS Sim' : 'Resume GPS Sim'}
                </button>
              </div>

              {/* Big Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 py-4 px-3 bg-black/40 rounded-2xl backdrop-blur-md border border-emerald-400/20 text-center">
                <div>
                  <div className="text-[10px] text-emerald-300 uppercase tracking-widest font-bold">ETA To Your Stop</div>
                  <div className="text-2xl sm:text-3xl font-black text-white mt-1">{etaMinutes} mins</div>
                </div>
                <div className="border-x border-white/15">
                  <div className="text-[10px] text-emerald-300 uppercase tracking-widest font-bold">Distance Away</div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">{currentDistance} km</div>
                </div>
                <div>
                  <div className="text-[10px] text-emerald-300 uppercase tracking-widest font-bold">Live Speed</div>
                  <div className="text-2xl sm:text-3xl font-black text-white mt-1">{speedKmh} km/h</div>
                </div>
              </div>

              {/* Route Progress */}
              <div className="mt-5 pt-4 border-t border-emerald-500/20">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-200 mb-2">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-400 animate-bounce" />
                    Van passing: Bazaar Road Junction
                  </span>
                  <span className="text-emerald-300">Your Stop: Green Avenue Gate 2</span>
                </div>

                <div className="relative w-full h-3.5 bg-emerald-950/80 rounded-full overflow-hidden border border-emerald-600/40">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-700"
                    style={{ width: `${Math.min(95, 100 - (currentDistance / 2.5) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-300 mt-1.5 font-mono">
                  <span>Meitram Campus</span>
                  <span>Your Stop (Green Ave)</span>
                  <span>Terminal</span>
                </div>
              </div>
            </div>

            {/* Driver Card */}
            <div className="bg-white dark:bg-[#0E1E31] rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-extrabold text-base shadow-md">
                  RS
                </div>
                <div>
                  <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                    Ramesh Singh (Van Driver)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Attendant: Sita Devi • Vehicle: Tata Starbus #04
                  </div>
                </div>
              </div>

              <a 
                href="tel:+919876543210" 
                onClick={(e) => {
                  e.preventDefault();
                  showToast('Calling Van Driver: +91 98765 43210', 'info');
                }}
                className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span>Call Driver</span>
              </a>
            </div>

          </div>

          {/* Right: Route Stops timeline (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="bg-white dark:bg-[#0E1E31] rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
                <span className="text-xs font-black text-[#002B66] dark:text-white uppercase tracking-wider">
                  Full Route Schedule
                </span>
                <span className="text-[11px] text-slate-400">Total 5 Stops</span>
              </div>

              <div className="space-y-4">
                {stops.map((stop, idx) => (
                  <div key={idx} className="flex items-start gap-3 relative">
                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        stop.status === 'completed'
                          ? 'bg-emerald-500 text-white'
                          : stop.status === 'in_progress'
                          ? 'bg-amber-500 text-white ring-4 ring-amber-400/30 animate-pulse'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                      }`}>
                        {stop.status === 'completed' ? '✓' : idx + 1}
                      </div>
                      {idx < stops.length - 1 && (
                        <div className={`w-0.5 h-9 ${
                          stop.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                        }`} />
                      )}
                    </div>

                    <div className="flex-1 pb-1">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${
                          stop.isStudentStop 
                            ? 'text-emerald-600 dark:text-emerald-400 font-black' 
                            : 'text-slate-800 dark:text-slate-200'
                        }`}>
                          {stop.name}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 font-semibold">{stop.time}</span>
                      </div>
                      {stop.isStudentStop && (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                          Boarding / Deboarding Point
                        </span>
                      )}
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {stop.status === 'completed' && 'Departed on time'}
                        {stop.status === 'in_progress' && 'Vehicle currently at this station'}
                        {stop.status === 'upcoming' && 'Scheduled stop'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Safe Pick Screen */
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-6 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 rounded-3xl p-6 border border-emerald-200 dark:border-emerald-800/40 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold shadow-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Safe Pick Gate & Van Pass</span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
              Present this verified digital pass when taking your child from the school bus stop or the main campus gate.
            </p>

            {/* QR Pass */}
            <div className="w-52 h-52 mx-auto bg-white p-4 rounded-3xl shadow-lg border-2 border-emerald-500 flex flex-col items-center justify-center relative">
              <QrCode className="w-44 h-44 text-slate-900" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-md">
                  M
                </div>
              </div>
            </div>

            <div className="pt-2">
              <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                Daily Security Pickup PIN
              </div>
              <div className="text-4xl font-black font-mono tracking-widest text-emerald-700 dark:text-emerald-400 mt-1">
                {pickupOtp}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Valid for: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>

          <div className="md:col-span-6 space-y-3">
            <div className="bg-white dark:bg-[#0E1E31] rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
                <span className="text-xs font-black text-[#002B66] dark:text-white uppercase tracking-wider">
                  Authorized Pickup Persons
                </span>
                <button
                  onClick={() => showToast('New guardian registration request submitted', 'success')}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  + Add Guardian
                </button>
              </div>

              <div className="space-y-2.5">
                {guardians.map(g => (
                  <div 
                    key={g.id}
                    onClick={() => setSelectedGuardian(g.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedGuardian === g.id
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700 shadow-xs'
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                          {g.name}
                          <span className="text-[11px] font-semibold text-slate-400">({g.relation})</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{g.phone}</div>
                      </div>
                    </div>

                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                      g.id === 'g1'
                        ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}>
                      {g.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

