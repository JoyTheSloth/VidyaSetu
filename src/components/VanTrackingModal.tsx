import React, { useState, useEffect } from 'react';
import { 
  X, Navigation, Phone, ShieldCheck, MapPin, 
  User, ArrowLeft, QrCode, Radio
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';

interface VanTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'tracking' | 'safe_pick';
}

export const VanTrackingModal: React.FC<VanTrackingModalProps> = ({
  isOpen,
  onClose,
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

  // Daily pickup OTP
  const [pickupOtp, setPickupOtp] = useState<string>('4829');

  useEffect(() => {
    setActiveTab(defaultTab);
    if (isOpen) {
      apiService.getTransportTelemetry().then(data => {
        if (data) {
          setSpeedKmh(data.speedKmh || 26);
          setEtaMinutes(data.etaMinutes || 7);
          setCurrentDistance(data.distanceAwayKm || 1.8);
        }
      }).catch(() => {});
    }
  }, [defaultTab, isOpen]);

  // GPS Simulation interval
  useEffect(() => {
    if (!isOpen || !isSimulatingGps) return;
    const interval = setInterval(() => {
      setSpeedKmh(prev => Math.floor(22 + Math.random() * 12));
      setCurrentDistance(prev => {
        const next = +(prev - 0.1).toFixed(1);
        return next > 0.3 ? next : 1.8;
      });
      setEtaMinutes(prev => {
        const next = prev > 1 ? prev - 1 : 8;
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [isOpen, isSimulatingGps]);

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0D1A2B] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Top Header bar with School Van Branding */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-4 sm:p-5 flex items-center justify-between shadow-md relative">
          <div className="flex items-center gap-3">
            <button 
              onClick={onClose}
              className="hidden md:block p-1.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all text-white cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-white m-0">
                  {activeTab === 'tracking' ? 'Van Location & GPS Track' : 'Safe Pick Verification'}
                </h3>
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-950 animate-ping" />
                  Live
                </span>
              </div>
              <p className="text-xs text-emerald-100 m-0 mt-0.5">
                Bus #04 • Route Meitram Campus • Reg: MN-01-A-4482
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers: Tracking vs Safe Pick */}
        <div className="flex border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B1523] px-3 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('tracking')}
            className={`flex-1 py-2.5 text-xs font-extrabold rounded-t-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'tracking'
                ? 'bg-white dark:bg-[#0D1A2B] text-emerald-600 dark:text-emerald-400 border-t-2 border-emerald-500 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>Live Van Tracking</span>
          </button>

          <button
            onClick={() => setActiveTab('safe_pick')}
            className={`flex-1 py-2.5 text-xs font-extrabold rounded-t-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'safe_pick'
                ? 'bg-white dark:bg-[#0D1A2B] text-emerald-600 dark:text-emerald-400 border-t-2 border-emerald-500 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Safe Pick & QR Pass</span>
          </button>
        </div>

        {/* Body content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          
          {activeTab === 'tracking' ? (
            <>
              {/* Trip Switcher (Morning Pickup vs Afternoon Drop) */}
              <div className="flex items-center justify-between bg-slate-100 dark:bg-white/5 p-1 rounded-2xl">
                <button
                  onClick={() => setTripType('morning')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
                    tripType === 'morning'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  🌅 Morning Pickup (To School)
                </button>
                <button
                  onClick={() => setTripType('afternoon')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
                    tripType === 'afternoon'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  🌇 Afternoon Drop (To Home)
                </button>
              </div>

              {/* Simulated Map / Live Radar Card */}
              <div className="relative rounded-2xl overflow-hidden bg-linear-to-br from-[#082216] via-[#0F3524] to-[#0A1A14] text-white p-4 border border-emerald-500/30 shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-xs font-mono font-bold text-emerald-300">
                      GPS SATELLITE LOCK: ACTIVE
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setIsSimulatingGps(!isSimulatingGps);
                      showToast(isSimulatingGps ? 'GPS Simulation Paused' : 'GPS Simulation Resumed', 'info');
                    }}
                    className="text-[10px] font-bold text-emerald-200 bg-white/10 px-2 py-0.5 rounded-lg border border-white/20 hover:bg-white/20 transition-colors"
                  >
                    {isSimulatingGps ? 'Pause GPS Sim' : 'Resume GPS Sim'}
                  </button>
                </div>

                {/* Big Live ETA Display */}
                <div className="grid grid-cols-3 gap-2 my-2 py-3 px-2 bg-black/30 rounded-xl backdrop-blur-md border border-emerald-400/20 text-center">
                  <div>
                    <div className="text-[10px] text-emerald-300 uppercase tracking-widest font-semibold">ETA To Stop</div>
                    <div className="text-xl sm:text-2xl font-black text-white mt-0.5">{etaMinutes} mins</div>
                  </div>
                  <div className="border-x border-white/15">
                    <div className="text-[10px] text-emerald-300 uppercase tracking-widest font-semibold">Distance</div>
                    <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-0.5">{currentDistance} km</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-emerald-300 uppercase tracking-widest font-semibold">Live Speed</div>
                    <div className="text-xl sm:text-2xl font-black text-white mt-0.5">{speedKmh} km/h</div>
                  </div>
                </div>

                {/* Visual Route Progress Track */}
                <div className="mt-4 pt-3 border-t border-emerald-500/20">
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-200 mb-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      Approaching Bazaar Road Junction
                    </span>
                    <span className="text-emerald-300">Target: Green Avenue Gate 2</span>
                  </div>

                  {/* Progress bar with animated van icon */}
                  <div className="relative w-full h-3 bg-emerald-950/80 rounded-full overflow-hidden border border-emerald-600/40">
                    <div 
                      className="h-full bg-linear-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-700"
                      style={{ width: `${Math.min(95, 100 - (currentDistance / 2.5) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-300 mt-1 font-mono">
                    <span>Meitram Campus</span>
                    <span>Your Stop (Green Ave)</span>
                    <span>Terminal</span>
                  </div>
                </div>
              </div>

              {/* Driver & Bus Info Card */}
              <div className="bg-slate-50 dark:bg-white/5 rounded-2xl p-3.5 border border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-extrabold text-sm shadow-md">
                    RS
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                      Ramesh Singh (Driver)
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Attendant: Sita Devi • DL: MN-09-2018-004
                    </div>
                  </div>
                </div>

                <a 
                  href="tel:+919876543210" 
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Calling Van Driver: +91 98765 43210', 'info');
                  }}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Driver</span>
                </a>
              </div>

              {/* Route Stops Timeline */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider px-1">
                  Route Stops & Status
                </div>
                <div className="bg-white dark:bg-white/5 rounded-2xl p-3 border border-slate-200/80 dark:border-white/10 space-y-3">
                  {stops.map((stop, idx) => (
                    <div key={idx} className="flex items-start gap-3 relative">
                      {/* Timeline dot */}
                      <div className="flex flex-col items-center">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          stop.status === 'completed'
                            ? 'bg-emerald-500 text-white'
                            : stop.status === 'in_progress'
                            ? 'bg-amber-500 text-white ring-4 ring-amber-400/30 animate-pulse'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                        }`}>
                          {stop.status === 'completed' ? '✓' : idx + 1}
                        </div>
                        {idx < stops.length - 1 && (
                          <div className={`w-0.5 h-7 ${
                            stop.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                          }`} />
                        )}
                      </div>

                      {/* Stop details */}
                      <div className="flex-1 pb-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-bold ${
                            stop.isStudentStop 
                              ? 'text-emerald-600 dark:text-emerald-400 underline decoration-2' 
                              : 'text-slate-800 dark:text-slate-200'
                          }`}>
                            {stop.name}
                            {stop.isStudentStop && (
                              <span className="ml-1.5 px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                                Your Stop
                              </span>
                            )}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 font-semibold">{stop.time}</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {stop.status === 'completed' && 'Departed on schedule'}
                          {stop.status === 'in_progress' && 'Van currently at this point'}
                          {stop.status === 'upcoming' && 'Scheduled stop'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Safe Pick QR & Daily OTP */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 rounded-3xl p-5 border border-emerald-200 dark:border-emerald-800/40 text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Safe Pick Security</span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs mx-auto">
                  Show this dynamic QR code or OTP to the school van attendant or gate security when picking up your child.
                </p>

                {/* Dynamic QR Code Box */}
                <div className="w-44 h-44 mx-auto bg-white p-3 rounded-2xl shadow-md border-2 border-emerald-500 flex flex-col items-center justify-center relative">
                  <QrCode className="w-36 h-36 text-slate-900" />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shadow-md">
                      M
                    </div>
                  </div>
                </div>

                {/* Daily Security OTP */}
                <div className="pt-2">
                  <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                    Today's Safe Pick Verification PIN
                  </div>
                  <div className="text-3xl font-black font-mono tracking-widest text-emerald-700 dark:text-emerald-400 mt-1">
                    {pickupOtp}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Valid for: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>

              {/* Authorized Guardians List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Authorized Pickup Persons
                  </span>
                  <button 
                    onClick={() => showToast('Guardian authorization request sent to School Admin', 'success')}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    + Add Person
                  </button>
                </div>

                <div className="space-y-2">
                  {guardians.map(g => (
                    <div 
                      key={g.id}
                      onClick={() => setSelectedGuardian(g.id)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedGuardian === g.id
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700 shadow-xs'
                          : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                            {g.name}
                            <span className="text-[10px] font-semibold text-slate-400">({g.relation})</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{g.phone}</div>
                        </div>
                      </div>

                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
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
            </>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-50 dark:bg-[#0B1523] border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            <span>Telemetry: 12 GPS Satellites Connected</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

