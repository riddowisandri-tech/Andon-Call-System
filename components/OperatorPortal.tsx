
import React, { useState } from 'react';
import { Ticket } from '../types';
import { announceCall } from '../services/geminiService';
import { playDispatchSound } from '../services/audioService';
import { FCT_LINES } from '../constants';
import { 
  Send, 
  Activity, 
  Settings, 
  Tag, 
  Info, 
  Volume2, 
  Pencil, 
  Zap, 
  SignalHigh,
  Hash,
  MapPin
} from 'lucide-react';

interface OperatorPortalProps {
  availableModels: string[];
  availableNgReasons: string[];
  onAddModel: (model: string) => void;
  onRemoveModel: (model: string) => void;
  onAddNgReason: (reason: string) => void;
  onRemoveNgReason: (reason: string) => void;
  onTicketCreate: (ticket: Ticket) => void;
}

const OperatorPortal: React.FC<OperatorPortalProps> = ({ 
  availableModels, 
  availableNgReasons,
  onTicketCreate 
}) => {
  const [model, setModel] = useState('');
  const [line, setLine] = useState('');
  const [ngId, setNgId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!model.trim() || !line.trim() || !ngId.trim()) return;

    setIsSubmitting(true);
    playDispatchSound();

    const newTicket: Ticket = {
      id: Math.random().toString(36).substr(2, 9),
      model: model.trim(),
      ngId: ngId.trim(),
      station: line.trim(), // Using dynamic line instead of hardcoded FCT Area
      status: 'PENDING',
      createdAt: Date.now(),
    };

    onTicketCreate(newTicket);
    
    // Voice announcement uses the dynamic line name
    announceCall(line.trim(), model.trim(), ngId.trim()).finally(() => {
      setIsSubmitting(false);
      setModel('');
      setLine('');
      setNgId('');
    });
  };

  // Waveform simulator for the header
  const Waveform = () => (
    <div className="flex items-end justify-center gap-1 h-6 opacity-30">
      {[...Array(40)].map((_, i) => (
        <div 
          key={i} 
          className="w-1 bg-red-500 rounded-full" 
          style={{ 
            height: `${Math.random() * 100}%`,
            transition: 'height 0.2s ease-in-out'
          }} 
        />
      ))}
    </div>
  );

  const isFormValid = model.trim() && line.trim() && ngId.trim();

  return (
    <div className="max-w-xl mx-auto bg-white rounded-[2.5rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.15)] border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Dark Header Section */}
      <div className="bg-[#111827] p-8 pb-4 relative">
        <div className="flex justify-between items-start mb-6">
          <div className="flex gap-4">
            <div className="w-14 h-14 bg-red-900/30 rounded-2xl flex items-center justify-center border border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
              <div className="relative">
                 <div className="w-6 h-6 border-2 border-red-500 rounded-full animate-ping absolute"></div>
                 <Activity className="text-red-500 relative z-10" size={24} />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-wide uppercase">FCT Technician Call Ticket</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Operator Console V5.5</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Signal Status</div>
            <div className="flex gap-1 justify-end">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`w-1.5 h-3 rounded-sm ${i < 4 ? 'bg-red-500' : 'bg-slate-700'}`}></div>
              ))}
              <Volume2 size={16} className="text-slate-500 ml-2" />
            </div>
          </div>
        </div>
        
        {/* Waveform visualizer area */}
        <div className="mt-4 overflow-hidden">
          <Waveform />
        </div>
      </div>

      <div className="p-8 space-y-10">
        {/* 01. Machine Model Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Settings size={14} className="text-red-400" />
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">01. Machine Model Identification</label>
            </div>
            <span className="bg-slate-50 px-2 py-0.5 rounded text-[8px] font-black text-slate-400 uppercase border border-slate-100">Adaptive DG Enabled</span>
          </div>
          
          <div className="relative">
            <input 
              type="text"
              placeholder="Type model name..."
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-8 py-5 rounded-3xl bg-slate-50/50 border border-slate-100 outline-none focus:border-blue-400 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-300 shadow-sm"
            />
            <Pencil className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          </div>

          <div className="flex flex-wrap gap-2">
            {availableModels.map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setModel(m)}
                className={`px-4 py-2 rounded-xl border font-bold text-[10px] uppercase tracking-wider transition-all ${
                  model === m 
                  ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-md' 
                  : 'border-slate-100 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* 02. Production Line Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Hash size={14} className="text-red-400" />
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">02. Production Line Identification</label>
            </div>
            <span className="bg-slate-50 px-2 py-0.5 rounded text-[8px] font-black text-slate-400 uppercase border border-slate-100">Geo-Lock Active</span>
          </div>
          
          <div className="relative">
            <input 
              type="text"
              placeholder="Type line number (e.g. Line 01)..."
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className="w-full px-8 py-5 rounded-3xl bg-slate-50/50 border border-slate-100 outline-none focus:border-blue-400 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-300 shadow-sm"
            />
            <MapPin className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          </div>

          <div className="flex flex-wrap gap-2">
            {FCT_LINES.map(l => (
              <button
                key={l}
                type="button"
                onClick={() => setLine(l)}
                className={`px-4 py-2 rounded-xl border font-bold text-[10px] uppercase tracking-wider transition-all ${
                  line === l 
                  ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-md' 
                  : 'border-slate-100 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* 03. NG Diagnostic Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Tag size={14} className="text-red-400" />
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">03. NG Diagnostic Signature</label>
            </div>
            <span className="bg-slate-50 px-2 py-0.5 rounded text-[8px] font-black text-slate-400 uppercase border border-slate-100">Dynamic Fault Log</span>
          </div>
          
          <div className="relative">
            <input 
              type="text"
              placeholder="Type error code or description..."
              value={ngId}
              onChange={(e) => setNgId(e.target.value)}
              className="w-full px-8 py-5 rounded-3xl bg-slate-50/50 border border-slate-100 outline-none focus:border-blue-400 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-300 shadow-sm"
            />
            <Zap className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          </div>

          <div className="flex flex-wrap gap-2">
            {availableNgReasons.map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setNgId(r)}
                className={`px-4 py-2 rounded-xl border font-bold text-[10px] uppercase tracking-wider transition-all ${
                  ngId === r 
                  ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-md' 
                  : 'border-slate-100 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Verification Protocol Box */}
        <div className="bg-blue-50/60 border border-blue-100 rounded-3xl p-6 flex gap-6 items-start">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-500 flex-shrink-0">
             <Info size={24} />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-black text-blue-800 uppercase tracking-widest">Verification Protocol</h4>
            <p className="text-[11px] font-bold text-blue-700 leading-snug">Pastikan model, line produksi, dan NG ID sudah tertera dengan benar.</p>
            <p className="text-[11px] font-medium text-blue-500 leading-snug italic">Please ensure Machine Model, Line, and NG Identification are accurately recorded before dispatch. Precision in reporting significantly reduces diagnostic latency.</p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !isFormValid}
            className={`group relative w-full py-6 rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 transition-all duration-300 active:scale-[0.98] overflow-hidden ${
              isSubmitting || !isFormValid
              ? 'bg-slate-100 text-slate-300 cursor-not-allowed' 
              : 'bg-[#dc2626] hover:bg-[#b91c1c] text-white shadow-[0_15px_40px_-10px_rgba(220,38,38,0.4)]'
            }`}
          >
            {/* Glossy overlay */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/5 pointer-events-none" />
            
            {isFormValid && !isSubmitting && (
              <div className="p-2 bg-white/20 rounded-xl">
                <SignalHigh size={20} className="animate-pulse" />
              </div>
            )}
            
            <span className="tracking-[0.05em] uppercase">
              {isSubmitting ? 'Transmitting Request...' : 'Call Technician'}
            </span>
            
            {!isSubmitting && (
              <Send size={20} className={`transition-transform duration-500 ${isFormValid ? 'translate-x-1 -translate-y-1 group-hover:translate-x-2 group-hover:-translate-y-2' : ''}`} />
            )}
            {isSubmitting && <Activity className="animate-spin" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OperatorPortal;
