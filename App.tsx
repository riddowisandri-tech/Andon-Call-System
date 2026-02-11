
import React, { useState, useEffect } from 'react';
import { Ticket } from './types';
import OperatorPortal from './components/OperatorPortal';
import TechnicianPortal from './components/TechnicianPortal';
import Dashboard from './components/Dashboard';
import { 
  BarChart3, 
  Layout, 
  MessageSquareText, 
  Monitor, 
  Smartphone, 
  Wrench, 
  ArrowLeft,
  Activity,
  ShieldCheck,
  Radio,
  Clock
} from 'lucide-react';
import { FCT_MODELS, NG_REASONS } from './constants';

const SiixLogo = ({ size = 'normal', theme = 'light' }: { size?: 'normal' | 'large', theme?: 'light' | 'dark' }) => (
  <div className={`flex flex-col items-center justify-center rounded-2xl shadow-2xl border overflow-hidden select-none transition-all ${
    theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
  } ${size === 'large' ? 'w-56 h-36 p-6' : 'w-24 h-16 p-2'}`}>
    <div className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 120 70" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <text x="10" y="42" className={`${theme === 'dark' ? 'fill-white' : 'fill-black'} font-bold text-[36px]`} style={{ fontFamily: 'Arial, sans-serif', letterSpacing: '-2px' }}>s</text>
        <circle cx="41" cy="14" r="5" fill="#1d5fb1" />
        <rect x="37.5" y="22" width="7" height="20" fill={theme === 'dark' ? '#fff' : '#000'} />
        <rect x="54.5" y="14" width="7" height="20" fill={theme === 'dark' ? '#fff' : '#000'} />
        <circle cx="58" cy="42" r="5" fill="#f39200" />
        <text x="70" y="42" className={`${theme === 'dark' ? 'fill-white' : 'fill-black'} font-bold text-[36px]`} style={{ fontFamily: 'Arial, sans-serif', letterSpacing: '-2px' }}>x</text>
        <text x="60" y="60" className={`${theme === 'dark' ? 'fill-slate-400' : 'fill-black'} font-serif italic font-bold text-[10px]`}>We care.</text>
      </svg>
    </div>
  </div>
);

type AppMode = 'select' | 'operator' | 'technician' | 'dashboard';

const App: React.FC = () => {
  const getInitialMode = (): AppMode => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') as AppMode;
    return (['operator', 'technician', 'dashboard'].includes(mode)) ? mode : 'select';
  };

  const [mode, setMode] = useState<AppMode>(getInitialMode());
  
  const [availableModels, setAvailableModels] = useState<string[]>(() => {
    const saved = localStorage.getItem('andon-models');
    return saved ? JSON.parse(saved) : FCT_MODELS;
  });

  const [availableNgReasons, setAvailableNgReasons] = useState<string[]>(() => {
    const saved = localStorage.getItem('andon-ng-reasons');
    return saved ? JSON.parse(saved) : NG_REASONS;
  });

  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem('andon-tickets');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('andon-tickets', JSON.stringify(tickets));
  }, [tickets]);

  const handleTicketCreate = (newTicket: Ticket) => setTickets(prev => [newTicket, ...prev]);
  const handleAddModel = (m: string) => setAvailableModels(prev => [...new Set([...prev, m])]);
  const handleRemoveModel = (m: string) => setAvailableModels(prev => prev.filter(x => x !== m));
  const handleAddNgReason = (r: string) => setAvailableNgReasons(prev => [...new Set([...prev, r])]);
  const handleRemoveNgReason = (r: string) => setAvailableNgReasons(prev => prev.filter(x => x !== r));
  const handleAcknowledge = (id: string, name: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'ACKNOWLEDGED', acknowledgedAt: Date.now(), technicianName: name } : t));
  };
  const handleResolve = (id: string, action: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'RESOLVED', resolvedAt: Date.now(), actionTaken: action } : t));
  };

  const activeCount = tickets.filter(t => t.status !== 'RESOLVED').length;

  // Entry Screen
  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-[#0a0f1e] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent animate-[scan_3s_linear_infinite]"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center w-full max-w-6xl">
          <div className="mb-16 flex flex-col items-center text-center">
            <div className="p-1 bg-slate-800 rounded-3xl mb-8 shadow-2xl">
              <SiixLogo size="large" theme="dark" />
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase flex items-center gap-4">
              FCT <span className="text-blue-500">Andon</span> System
            </h1>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
                <Radio size={12} className="text-blue-500 animate-pulse" />
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Master Node Live</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-slate-800 border border-slate-700 rounded-full">
                <Clock size={12} className="text-slate-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
            {/* Operator Card */}
            <button 
              onClick={() => setMode('operator')}
              className="group relative bg-white/[0.03] backdrop-blur-xl hover:bg-white/[0.07] p-10 rounded-[3rem] border border-white/10 hover:border-red-500/50 transition-all duration-500 flex flex-col items-center gap-6 text-white shadow-2xl overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-red-500/10 blur-[50px] group-hover:bg-red-500/20 transition-all"></div>
              <div className="p-6 bg-red-500/10 group-hover:bg-red-500 rounded-[2.5rem] transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                <Smartphone size={56} className="text-red-500 group-hover:text-white" />
              </div>
              <div className="text-center">
                <span className="text-2xl font-black uppercase tracking-widest block mb-2">Operator</span>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest opacity-60">Ticketing Terminal</p>
              </div>
              <div className="mt-4 flex gap-1 opacity-20">
                {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-white rounded-full"></div>)}
              </div>
            </button>

            {/* Technician Card */}
            <button 
              onClick={() => setMode('technician')}
              className="group relative bg-white/[0.03] backdrop-blur-xl hover:bg-white/[0.07] p-10 rounded-[3rem] border border-white/10 hover:border-blue-500/50 transition-all duration-500 flex flex-col items-center gap-6 text-white shadow-2xl overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-blue-500/10 blur-[50px] group-hover:bg-blue-500/20 transition-all"></div>
              <div className="p-6 bg-blue-500/10 group-hover:bg-blue-500 rounded-[2.5rem] transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(59,130,246,0.4)]">
                <Wrench size={56} className="text-blue-500 group-hover:text-white" />
              </div>
              <div className="text-center">
                <span className="text-2xl font-black uppercase tracking-widest block mb-2">Technician</span>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest opacity-60">Response Console</p>
              </div>
              <div className="mt-4 flex gap-1 opacity-20">
                {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-white rounded-full"></div>)}
              </div>
            </button>

            {/* Dashboard Card */}
            <button 
              onClick={() => setMode('dashboard')}
              className="group relative bg-white/[0.03] backdrop-blur-xl hover:bg-white/[0.07] p-10 rounded-[3rem] border border-white/10 hover:border-emerald-500/50 transition-all duration-500 flex flex-col items-center gap-6 text-white shadow-2xl overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-emerald-500/10 blur-[50px] group-hover:bg-emerald-500/20 transition-all"></div>
              <div className="p-6 bg-emerald-500/10 group-hover:bg-emerald-500 rounded-[2.5rem] transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                <Monitor size={56} className="text-emerald-500 group-hover:text-white" />
              </div>
              <div className="text-center">
                <span className="text-2xl font-black uppercase tracking-widest block mb-2">Dashboard</span>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest opacity-60">Analytics Center</p>
              </div>
              <div className="mt-4 flex gap-1 opacity-20">
                {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-white rounded-full"></div>)}
              </div>
            </button>
          </div>

          {/* System Pulse Footer */}
          <div className="mt-20 flex flex-col md:flex-row items-center gap-12 text-slate-500">
             <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Active Requests</span>
                  <span className={`text-2xl font-black ${activeCount > 0 ? 'text-red-500' : 'text-slate-400'}`}>{activeCount}</span>
                </div>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${activeCount > 0 ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-slate-800 border-slate-700 text-slate-600'}`}>
                  {activeCount > 0 ? <Activity className="animate-pulse" /> : <ShieldCheck />}
                </div>
             </div>
             
             <div className="h-10 w-px bg-slate-800 hidden md:block"></div>

             <div className="text-center md:text-left">
                <p className="text-[10px] font-black uppercase tracking-[0.4em]">Siix Electronics Indonesia &bull; FCT Engineering Dept</p>
                <p className="text-[9px] font-bold text-slate-700 uppercase tracking-[0.2em] mt-1 italic">Authorized Personnel Only Beyond This Point</p>
             </div>
          </div>
        </div>

        <style>{`
          @keyframes scan {
            from { top: -5%; }
            to { top: 105%; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      <nav className="w-full md:w-24 bg-slate-900 flex md:flex-col items-center py-4 md:py-8 gap-4 md:gap-10 md:sticky md:top-0 md:h-screen z-50 shadow-2xl">
        <div className="flex-1 flex md:flex-col gap-4 md:gap-10 items-center px-4">
          <SiixLogo theme="dark" />
          
          <button 
            onClick={() => setMode('select')}
            className="p-3 md:p-4 rounded-2xl md:rounded-3xl text-slate-500 hover:text-white hover:bg-slate-800 transition-all"
            title="Switch Mode"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="h-px w-8 bg-slate-800 hidden md:block"></div>
          
          <div className="flex md:flex-col gap-4">
            <button 
              onClick={() => setMode('operator')}
              className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${mode === 'operator' ? 'bg-white text-slate-900' : 'text-slate-500 hover:text-white'}`}
            >
              <MessageSquareText size={24} />
            </button>
            <button 
              onClick={() => setMode('technician')}
              className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${mode === 'technician' ? 'bg-white text-slate-900' : 'text-slate-500 hover:text-white'}`}
            >
              <Layout size={24} />
            </button>
            <button 
              onClick={() => setMode('dashboard')}
              className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${mode === 'dashboard' ? 'bg-white text-slate-900' : 'text-slate-500 hover:text-white'}`}
            >
              <BarChart3 size={24} />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-10 max-w-7xl mx-auto w-full">
        <header className="mb-6 md:mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
              {mode === 'operator' && 'Operator Call Panel'}
              {mode === 'technician' && 'Maintenance Terminal'}
              {mode === 'dashboard' && 'Live Production TV'}
            </h1>
            <p className="text-slate-500 font-bold text-sm md:text-lg mt-1">
              Mode: <span className="uppercase text-blue-600">{mode}</span> &bull; SIIX FCT System
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">SIIX Network Active</span>
          </div>
        </header>

        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {mode === 'operator' && (
            <OperatorPortal 
              availableModels={availableModels}
              availableNgReasons={availableNgReasons}
              onAddModel={handleAddModel}
              onRemoveModel={handleRemoveModel}
              onAddNgReason={handleAddNgReason}
              onRemoveNgReason={handleRemoveNgReason}
              onTicketCreate={handleTicketCreate} 
            />
          )}
          {mode === 'technician' && (
            <TechnicianPortal 
              tickets={tickets} 
              onAcknowledge={handleAcknowledge}
              onResolve={handleResolve}
            />
          )}
          {mode === 'dashboard' && (
            <Dashboard tickets={tickets} />
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
