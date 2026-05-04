import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Ruler, Scale, TrendingUp, ChevronRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../lib/supabase';
import { UserProfile, WeightEntry } from '../types';
import { toast } from 'sonner';

export default function BioModule() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<WeightEntry[]>([]);
  const [newWeight, setNewWeight] = useState('');
  const [newHeight, setNewHeight] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userProfile = await api.getProfile();
      const weightHistory = await api.getWeightHistory();
      setProfile(userProfile);
      setHistory(weightHistory);
      if (userProfile?.height) {
        setNewHeight(userProfile.height.toString());
      }
    } catch (error) {
      console.warn("Failed to load data from Supabase:", error);
    }
  };

  const handleUpdateWeight = async () => {
    const weightValue = parseFloat(newWeight);
    if (Number.isNaN(weightValue) || weightValue <= 0) return;
    try {
      await api.updateProfile({ current_weight: weightValue });
      setProfile(prev => prev ? { ...prev, current_weight: weightValue } : { height: parseFloat(newHeight || '180'), current_weight: weightValue });
      await loadData(); // Recarrega o histórico de peso atualizado
      toast.success('Peso atualizado!', {
        style: { background: '#18181b', border: '1px solid rgba(34, 211, 238, 0.2)', color: '#fff', borderRadius: '16px' }
      });
      setNewWeight('');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao atualizar peso.');
    }
  };

  const handleUpdateHeight = async () => {
    const heightValue = parseFloat(newHeight);
    if (Number.isNaN(heightValue) || heightValue <= 0) return;
    try {
      await api.updateProfile({ height: heightValue });
      setProfile(prev => prev ? { ...prev, height: heightValue } : { height: heightValue, current_weight: parseFloat(newWeight || '80') });
      await loadData();
      toast.success('Altura atualizada!', {
        style: { background: '#18181b', border: '1px solid rgba(139, 92, 246, 0.2)', color: '#fff', borderRadius: '16px' }
      });
      setNewHeight('');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao atualizar altura.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-6">
        <h2 className="text-xs uppercase tracking-[0.4em] font-black text-white/20 mb-2">Biometria & Evolução</h2>
        <div className="flex items-center gap-2 text-neon-cyan/50 text-[10px] font-bold">
          <TrendingUp size={12} />
          <span>ESTADO ATUAL DO ORGANISMO</span>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-[32px] p-6 relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Scale size={40} className="text-neon-cyan" />
          </div>
          <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-2">Peso Corporal</label>
          <div className="text-3xl font-mono text-white tabular-nums">
            {profile?.current_weight || '--'} <span className="text-xs text-zinc-500">kg</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <input
              type="number"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="Novo"
              className="w-full bg-white/[0.03] border border-white/[0.05] rounded-[14px] px-4 py-3 text-sm focus:border-neon-cyan/30 focus:bg-white/[0.05] focus:outline-none transition-all"
            />
            <button
              onClick={handleUpdateWeight}
              className="bg-white/10 text-white p-3 rounded-[14px] hover:bg-neon-cyan hover:text-black transition-colors"
            >
              <ChevronRight size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <div className="glass rounded-[32px] p-6 relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Ruler size={40} className="text-neon-violet" />
          </div>
          <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-2">Altura</label>
          <div className="text-3xl font-mono text-white tabular-nums">
            {profile?.height || '--'} <span className="text-xs text-zinc-500">cm</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <input
              type="number"
              value={newHeight}
              onChange={(e) => setNewHeight(e.target.value)}
              placeholder="Altura"
              className="w-full bg-white/[0.03] border border-white/[0.05] rounded-[14px] px-4 py-3 text-sm focus:border-neon-violet/30 focus:bg-white/[0.05] focus:outline-none transition-all"
            />
            <button
              onClick={handleUpdateHeight}
              className="bg-white/10 text-white p-3 rounded-[14px] hover:bg-neon-violet hover:text-white transition-colors"
            >
              <ChevronRight size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Evolution Graph */}
      <div className="glass rounded-[32px] p-8">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-sm font-bold tracking-widest uppercase text-white/60">Evolução do Peso</h3>
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse"></div>
            <div className="text-[10px] text-neon-cyan font-bold uppercase">Live Tracker</div>
          </div>
        </div>
        <div className="h-[200px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff03" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#ffffff20"
                fontSize={10}
                tickMargin={10}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke="#ffffff20"
                fontSize={10}
                axisLine={false}
                tickLine={false}
                domain={['dataMin - 1', 'dataMax + 1']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: '16px',
                  fontSize: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
                }}
                itemStyle={{ color: '#22d3ee' }}
              />
              <Area
                type="monotone"
                dataKey="weight"
                stroke="#22d3ee"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorWeight)"
                activeDot={{ r: 6, stroke: '#22d3ee', strokeWidth: 2, fill: '#09090b' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}