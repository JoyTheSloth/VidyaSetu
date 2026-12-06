import React, { useState, useEffect } from 'react';
import {
  Navigation, Phone, ShieldCheck, MapPin,
  User, QrCode, Clock, CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface VanTrackingViewProps {
  onBack?: () => void;
  defaultTab?: 'tracking' | 'safe_pick';
}

export const VanTrackingView: React.FC<VanTrackingViewProps> = ({
  defaultTab = 'tracking'
}) => {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'tracking' | 'safe_pick'>(defaultTab);
  const [isSimulatingGps, setIsSimulatingGps] = useState<boolean>(true);
  const [etaMinutes, setEtaMinutes] = useState<number>(7);
  const [currentDistance, setCurrentDistance] = useState<number>(1.8);
  const [speedKmh, setSpeedKmh] = useState<number>(26);
  const [selectedGuardian, setSelectedGuardian] = useState<string>('g1');
  const [pickupOtp] = useState<string>('4829');
  const [locationEnabled, setLocationEnabled] = useState<boolean>(false);
  const [showLocationPrompt, setShowLocationPrompt] = useState<boolean>(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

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

  const handleEnablePreciseLocation = () => {
    setShowLocationPrompt(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({ lat: +pos.coords.latitude.toFixed(4), lng: +pos.coords.longitude.toFixed(4) });
          setLocationEnabled(true);
          showToast('Precise GPS location enabled. Showing route to Bus #04.', 'success');
        },
        () => {
          setUserCoords({ lat: 24.7828, lng: 93.9215 });
          setLocationEnabled(true);
          showToast('Precise location enabled (Imphal West GPS). Showing route to Bus #04.', 'success');
        },
        { enableHighAccuracy: true, timeout: 4000 }
      );
    } else {
      setUserCoords({ lat: 24.7828, lng: 93.9215 });
      setLocationEnabled(true);
      showToast('Precise location enabled. Showing route to Bus #04.', 'success');
    }
  };

  const stops = [
    { name: 'School Main Campus (Meitram)', time: '07:15 AM', status: 'completed' },
    { name: 'Meitram North Crossing', time: '07:28 AM', status: 'completed' },
    { name: 'Bazaar Road Junction', time: '07:38 AM', status: 'in_progress' },
    { name: 'Green Avenue Gate 2 (Your Stop)', time: '07:48 AM', status: 'upcoming', isStudentStop: true },
    { name: 'Lakeside Terminal', time: '08:05 AM', status: 'upcoming' },
  ];

  const guardians = [
    { id: 'g1', name: 'Joydeep Paul', relation: 'Father', phone: '+91 98765 43210', status: 'Primary Authorized' },
    { id: 'g2', name: 'Ananya Paul', relation: 'Mother', phone: '+91 98765 43211', status: 'Authorized' },
  ];

  return (
    <div className="w-full space-y-6 pb-20 sm:pb-8">
      {/* Clean Open Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#6B1D2F]/10 text-[#6B1D2F] dark:bg-rose-950/50 dark:text-rose-300 text-[11px] font-bold uppercase tracking-wider">
              Bus #04 • MN-01-A-4482
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Live GPS
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight m-0 mt-1">
            School Van Tracking
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 m-0 mt-0.5">
            Meitram – Green Avenue Route • Driver: Rajesh Singh
          </p>
        </div>

        {/* Segmented Tab Switcher */}
        <div className="p-1.5 rounded-2xl bg-white dark:bg-[#1A1114] border border-rose-100 dark:border-[#2E1A20] shadow-2xs inline-flex gap-1 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'tracking'
                ? 'bg-[#6B1D2F] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-rose-50/70 dark:hover:bg-white/5'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Live Map</span>
          </button>
          <button
            onClick={() => setActiveTab('safe_pick')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'safe_pick'
                ? 'bg-[#6B1D2F] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-rose-50/70 dark:hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Safe Pick Pass</span>
          </button>
        </div>
      </div>

      {activeTab === 'tracking' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Live GPS Map (8 cols) */}
          <div className="lg:col-span-8 bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                Live GPS Map &amp; Route Direction
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (locationEnabled) {
                      setLocationEnabled(false);
                      setUserCoords(null);
                      showToast('Location turned off', 'info');
                    } else {
                      setShowLocationPrompt(true);
                    }
                  }}
                  className={`text-xs font-bold px-4 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                    locationEnabled
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40'
                      : 'bg-[#6B1D2F] text-white border-[#6B1D2F] hover:bg-[#541524]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{locationEnabled ? 'Location On (Precise)' : 'Turn on Location'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsSimulatingGps(!isSimulatingGps);
                    showToast(isSimulatingGps ? 'GPS Simulation Paused' : 'GPS Simulation Resumed', 'info');
                  }}
                  className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-[#FAF7F5] dark:bg-white/10 px-3.5 py-2 rounded-xl border border-rose-100 dark:border-white/10 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  {isSimulatingGps ? 'Pause' : 'Resume'}
                </button>
              </div>
            </div>

            {/* Clean City-Block Map Canvas */}
            <div className="relative h-72 sm:h-80 rounded-2xl bg-[#FAF7F5] dark:bg-[#0F0A0C] border border-rose-100 dark:border-[#2E1A20] overflow-hidden">
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage: 'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />

              {/* Direction Line when Location is Enabled */}
              {locationEnabled && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 200" preserveAspectRatio="none">
                  <path
                    d="M 90 145 Q 200 95 305 58"
                    stroke="#6B1D2F"
                    strokeWidth="3"
                    strokeDasharray="6 6"
                    fill="none"
                  />
                </svg>
              )}

              {/* User Current Location */}
              {locationEnabled ? (
                <div className="absolute left-[16%] bottom-[20%] flex flex-col items-center">
                  <div className="relative flex items-center justify-center">
                    <span className="w-9 h-9 rounded-full bg-blue-500/20 animate-ping absolute" />
                    <span className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md relative z-10" />
                  </div>
                  <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-white dark:bg-[#1A1114] text-[10px] font-bold text-slate-800 dark:text-white shadow-xs border border-slate-200 dark:border-white/10">
                    You {userCoords ? `(${userCoords.lat}, ${userCoords.lng})` : ''}
                  </span>
                </div>
              ) : (
                <div className="absolute left-4 bottom-4 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-[#1A1114]/95 text-xs font-semibold text-slate-500 border border-rose-100 dark:border-white/10 shadow-xs">
                  Click &ldquo;Turn on Location&rdquo; to view direction from your position
                </div>
              )}

              {/* Van Marker */}
              <div className="absolute right-[16%] top-[20%] flex flex-col items-center">
                <div className="w-10 h-10 rounded-2xl bg-[#6B1D2F] text-white flex items-center justify-center shadow-lg border-2 border-white">
                  <Navigation className="w-4 h-4" />
                </div>
                <span className="mt-1.5 px-3 py-0.5 rounded-full bg-[#6B1D2F] text-white text-[11px] font-bold shadow-xs">
                  Bus #04 • {currentDistance} km away
                </span>
              </div>
            </div>

            {/* 3 Clean Metric Pills */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-[#FAF7F5] dark:bg-white/5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">ETA To Stop</div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{etaMinutes} mins</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF7F5] dark:bg-white/5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Distance</div>
                <div className="text-xl font-black text-[#6B1D2F] dark:text-rose-400 mt-0.5">{currentDistance} km</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF7F5] dark:bg-white/5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Speed</div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{speedKmh} km/h</div>
              </div>
            </div>
          </div>

          {/* Right: Route Stops & Driver Card (4 cols) */}
          <div className="lg:col-span-4 bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-5">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white m-0 mb-4">
                Route Stops
              </h3>
              <div className="space-y-3">
                {stops.map((stop, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                      stop.isStudentStop
                        ? 'bg-[#6B1D2F]/5 border-[#6B1D2F]/30 dark:bg-rose-950/30'
                        : 'bg-[#FAF7F5] dark:bg-white/5 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {stop.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : stop.status === 'in_progress' ? (
                        <Navigation className="w-4 h-4 text-[#6B1D2F] shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{stop.name}</div>
                        <div className="text-[10px] text-slate-400">{stop.time}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Driver Contact */}
            <div className="pt-4 border-t border-rose-100/80 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#6B1D2F]/10 text-[#6B1D2F] dark:text-rose-300 flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Rajesh Singh</div>
                  <div className="text-[11px] text-slate-400">Bus #04 Driver</div>
                </div>
              </div>
              <button
                onClick={() => showToast('Calling Driver Rajesh Singh (+91 98765 11223)...', 'info')}
                className="px-3.5 py-2 rounded-xl bg-[#6B1D2F] hover:bg-[#541524] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Safe Pick Pass Tab */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs flex flex-col items-center text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#6B1D2F]/10 text-[#6B1D2F] dark:text-rose-300 flex items-center justify-center">
              <QrCode className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white m-0">Safe Pick Gate Pass</h3>
              <p className="text-xs text-slate-500 mt-1">Show this OTP to the bus attendant at pickup.</p>
            </div>
            <div className="px-6 py-3 rounded-2xl bg-[#FAF7F5] dark:bg-white/5 border border-rose-100 dark:border-[#2E1A20] font-mono text-2xl font-black tracking-widest text-[#6B1D2F] dark:text-rose-300">
              {pickupOtp}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white m-0">Authorized Guardians</h3>
            <div className="space-y-3">
              {guardians.map((g) => (
                <div
                  key={g.id}
                  onClick={() => setSelectedGuardian(g.id)}
                  className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                    selectedGuardian === g.id
                      ? 'border-[#6B1D2F] bg-[#6B1D2F]/5'
                      : 'border-rose-100 dark:border-[#2E1A20] bg-[#FAF7F5] dark:bg-white/5'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{g.name} ({g.relation})</div>
                    <div className="text-xs text-slate-500">{g.phone}</div>
                  </div>
                  <span className="text-[11px] font-bold text-[#6B1D2F] dark:text-rose-300">{g.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Use Precise Location Permission Dialog */}
      {showLocationPrompt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1114] border border-rose-100 dark:border-[#2E1A20] rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#6B1D2F]/10 text-[#6B1D2F] dark:text-rose-400 flex items-center justify-center mx-auto">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white m-0">
                Use Precise Location?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                Allow Vidyasetu to access your device&apos;s precise GPS location to show your position and live direction to Bus #04 on the map.
              </p>
            </div>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleEnablePreciseLocation}
                className="w-full py-2.5 rounded-xl bg-[#6B1D2F] hover:bg-[#541524] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                While using the app (Precise)
              </button>
              <button
                type="button"
                onClick={() => setShowLocationPrompt(false)}
                className="w-full py-2.5 rounded-xl border border-rose-200 dark:border-[#2E1A20] text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                Don&apos;t Allow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
