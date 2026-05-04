import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, Trophy, X } from 'lucide-react';
import { api } from '../lib/supabase';

interface HistoryEntry {
  date: string;
  weight: number;
}

interface EvolucaoCargaProps {
  exerciseName: string;
  exerciseId?: string;
  onClose: () => void;
}

export default function EvolucaoCarga({ exerciseName, exerciseId, onClose }: EvolucaoCargaProps) {
  const [data, setData] = useState<HistoryEntry[]>([]);
  const [pr, setPr] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const history = await api.getExerciseHistory(exerciseName);
        setData(history || []);
        if (history && history.length > 0) {
          setPr(Math.max(...history.map(h => h.weight)));
        }
      } catch (error) {
        console.error("Erro ao buscar histórico de carga:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [exerciseName]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg glass rounded-[40px] p-8 border-white/10 relative overflow-hidden">
        {/* Glow Decor */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={16} className="text-neon-cyan" />
              <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-zinc-500">Progressão Bio-Mecânica</span>
            </div>
            <h2 className="text-2xl font-light text-zinc-300">
              {exerciseName} <span className="font-bold text-white uppercase italic tracking-tighter">Tendência</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-zinc-500 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass-light rounded-2xl p-4 border-white/5">
            <span className="text-[10px] uppercase font-bold text-zinc-600 block mb-1">Carga Máxima (PR)</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-mono text-white font-bold">{pr}kg</span>
              <div className="bg-amber-500/20 text-amber-500 p-1 rounded-md">
                <Trophy size={14} />
              </div>
            </div>
          </div>
          <div className="glass-light rounded-2xl p-4 border-white/5">
            <span className="text-[10px] uppercase font-bold text-zinc-600 block mb-1">Últimas 10 Sessões</span>
            <div className="text-2xl font-mono text-neon-cyan font-bold">+{data.length > 1 ? Math.max(0, data[data.length - 1].weight - data[0].weight) : 0}kg</div>
          </div>
        </div>

        <div className="h-48 w-full">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-neon-cyan/20 border-t-neon-cyan rounded-full animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#666', fontSize: 10 }}
                />
                <YAxis
                  hide
                  domain={['dataMin - 5', 'dataMax + 5']}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#22d3ee"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorWeight)"
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-medium">
            Mantenha a constância para otimizar o recrutamento de fibras
          </p>
        </div>
      </div>
    </motion.div>
  );
}
