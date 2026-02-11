
import React, { useMemo, useState, useEffect } from 'react';
import { Ticket } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { 
  Activity, 
  Zap, 
  Clock, 
  User, 
  Timer, 
  BarChart3, 
  PieChart as PieIcon, 
  ShieldAlert, 
  Cpu, 
  Target, 
  ListOrdered,
  Search,
  XCircle
} from 'lucide-react';

interface DashboardProps {
  tickets: Ticket[];
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

const Dashboard: React.FC<DashboardProps> = ({ tickets }) => {
  const [now, setNow] = useState(Date.now());
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const resolved = tickets.filter(t => t.status === 'RESOLVED');
    const activeCount = tickets.filter(t => t.status !== 'RESOLVED').length;
    
    const totalDowntimeMs = resolved.reduce((acc, t) => acc + ((t.resolvedAt || 0) - (t.createdAt || 0)), 0);
    const totalDowntimeMin = Math.round(totalDowntimeMs / 60000);

    // Calculate Most Frequent NG Model
    const modelMap: { [key: string]: number } = {};
    tickets.forEach(t => {
      modelMap[t.model] = (modelMap[t.model] || 0) + 1;
    });
    const modelData = Object.entries(modelMap).map(([name, value]) => ({ name, value }));
    const mostFrequentModel = modelData.sort((a, b) => b.value - a.value)[0]?.name || 'NONE';

    // Calculate Top 3 NG Reasons
    const ngMap: { [key: string]: number } = {};
    tickets.forEach(t => {
      ngMap[t.ngId] = (ngMap[t.ngId] || 0) + 1;
    });
    const ngData = Object.entries(ngMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
    
    const top3NG = ngData.slice(0, 3).map(item => item.name);

    return { 
      totalDowntimeMin, 
      mostFrequentModel, 
      top3NG, 
      ngData: ngData.slice(0, 6), 
      modelData, 
      total: tickets.length, 
      activeCount 
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    if (!searchTerm.trim()) return tickets;
    const lowerSearch = searchTerm.toLowerCase();
    return tickets.filter(t => 
      t.station.toLowerCase().includes(lowerSearch) ||
      t.model.toLowerCase().includes(lowerSearch) ||
      t.ngId.toLowerCase().includes(lowerSearch) ||
      (t.technicianName && t.technicianName.toLowerCase().includes(lowerSearch)) ||
      t.id.toLowerCase().includes(lowerSearch)
    );
  }, [tickets, searchTerm]);

  const formatDowntime = (createdAt: number, resolvedAt?: number) => {
    const end = resolvedAt || now;
    const diff = end - createdAt;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Top Banner Status */}
      <div className="bg-slate-900 rounded-[2rem] p-8 border-2 border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                <Activity className="text-blue-500 animate-pulse" size={32} />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-slate-900"></div>
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">Production Analytics Center</h2>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mt-1 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
                Live Diagnostic Feed • Back End Area
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="px-6 py-3 bg-slate-800 rounded-2xl border border-slate-700 flex flex-col items-center min-w-[120px]">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Calls</span>
              <span className="text-2xl font-black text-red-500 tabular-nums">{stats.activeCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Tickets */}
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-2 border-blue-500/20 hover:scale-[1.02] transition-transform">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
              <ShieldAlert size={20} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Tickets</span>
          </div>
          <div className="text-4xl font-black text-slate-900 tabular-nums tracking-tighter">{stats.total}</div>
        </div>

        {/* Most Frequent NG Model */}
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-2 border-amber-500/20 hover:scale-[1.02] transition-transform">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
              <Target size={20} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Critical Model failure</span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tighter truncate uppercase">{stats.mostFrequentModel}</div>
        </div>

        {/* Total Downtime */}
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-2 border-red-500/20 hover:scale-[1.02] transition-transform">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-500/10 rounded-xl text-red-500">
              <Zap size={20} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Downtime</span>
          </div>
          <div className="text-4xl font-black text-slate-900 tabular-nums tracking-tighter">{stats.totalDowntimeMin}m</div>
        </div>

        {/* Top 3 NG Reasons */}
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-2 border-green-500/20 hover:scale-[1.02] transition-transform min-h-[160px]">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-500">
              <ListOrdered size={20} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top 3 Fault Vectors</span>
          </div>
          <div className="space-y-1.5">
            {stats.top3NG.length > 0 ? stats.top3NG.map((reason, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded">0{i+1}</span>
                <span className="text-[11px] font-black text-slate-700 truncate uppercase tracking-tighter leading-none">{reason}</span>
              </div>
            )) : (
              <div className="text-slate-300 font-bold text-sm italic">No data recorded</div>
            )}
          </div>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* NG Pareto Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <BarChart3 size={20} />
              </div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">NG Diagnostic Pareto</h3>
            </div>
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <div className="w-3 h-3 bg-slate-200 rounded-full"></div>
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.ngData} layout="vertical" margin={{ left: 20 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#60a5fa" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 10, fontWeight: 800, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                />
                <Bar dataKey="value" fill="url(#barGradient)" radius={[0, 12, 12, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Model Mix Chart */}
        <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl border border-slate-800 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-blue-400">
              <PieIcon size={20} />
            </div>
            <h3 className="text-lg font-black uppercase tracking-tight">Model Distribution</h3>
          </div>
          <div className="h-[280px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.modelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {stats.modelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Unit</span>
              <span className="text-3xl font-black">{stats.total}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-8">
            {stats.modelData.slice(0, 4).map((d, i) => (
              <div key={d.name} className="flex items-center gap-2 p-2 bg-slate-800 rounded-xl border border-slate-700">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                <span className="text-[9px] font-bold text-slate-400 truncate">{d.name}</span>
                <span className="text-[10px] font-black ml-auto">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Transmission Log Table */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-10 py-8 border-b border-slate-50 flex flex-col lg:flex-row lg:justify-between lg:items-center bg-slate-50/50 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
              <Cpu size={20} />
            </div>
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">System Transmission Logs</h3>
          </div>
          
          <div className="flex items-center gap-4 flex-1 lg:max-w-md">
            <div className="relative flex-1">
              <input 
                type="text"
                placeholder="Search history (Station, Model, NG Tag...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-10 py-3 bg-white border-2 border-slate-200 rounded-2xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-bold text-slate-700 text-sm shadow-sm"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
                >
                  <XCircle size={18} />
                </button>
              )}
            </div>
            <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 hover:-translate-y-0.5 whitespace-nowrap">
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="px-10 py-6 border-b border-slate-50">Station / Line</th>
                <th className="px-10 py-6 border-b border-slate-50">Unit Model</th>
                <th className="px-10 py-6 border-b border-slate-50">NG ID</th>
                <th className="px-10 py-6 border-b border-slate-50">Technician</th>
                <th className="px-10 py-6 border-b border-slate-50 text-right">Downtime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTickets.slice(0, 50).map(ticket => (
                <tr key={ticket.id} className="group hover:bg-blue-50/30 transition-all">
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-3">
                       <div className={`w-2 h-2 rounded-full ${ticket.status === 'RESOLVED' ? 'bg-slate-300' : 'bg-red-500 animate-pulse'}`}></div>
                       <span className="font-black text-slate-700 text-lg tracking-tight">{ticket.station}</span>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <span className="font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg text-sm">{ticket.model}</span>
                  </td>
                  <td className="px-10 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-wider uppercase border-2 ${
                      ticket.status === 'RESOLVED' 
                        ? 'bg-green-50 text-green-700 border-green-100' 
                        : ticket.status === 'ACKNOWLEDGED' 
                          ? 'bg-blue-50 text-blue-700 border-blue-100' 
                          : 'bg-red-50 text-red-700 border-red-100'
                    }`}>
                      {ticket.ngId}
                    </span>
                  </td>
                  <td className="px-10 py-6">
                    {ticket.technicianName ? (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                           <User size={14} className="text-slate-500" />
                        </div>
                        <span className="text-sm font-black text-slate-800">{ticket.technicianName}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-slate-400 italic text-xs font-bold">
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                        Awaiting Response...
                      </div>
                    )}
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl font-mono font-black text-lg ${
                      ticket.status === 'RESOLVED' ? 'bg-slate-50 text-slate-400' : 'bg-red-50 text-red-600 shadow-sm'
                    }`}>
                      {!ticket.resolvedAt && <Timer size={16} className="animate-spin" style={{ animationDuration: '3s' }} />}
                      {formatDowntime(ticket.createdAt, ticket.resolvedAt)}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTickets.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-10 py-20 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-4 opacity-30">
                      <Search size={48} />
                      <p className="font-black uppercase tracking-widest text-sm">No records matching "{searchTerm}"</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
