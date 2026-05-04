import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Timer, CheckCircle2, ChevronLeft, Dumbbell, History } from 'lucide-react';
import { WorkoutPlan } from '../types';
import { api } from '../lib/supabase';
import ExerciseCard from './ExerciseCard';
import { toast } from 'sonner';

export default function ExecutionModule() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<WorkoutPlan | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [completedSets, setCompletedSets] = useState(0);

  useEffect(() => {
    loadPlans();
  }, []);

  useEffect(() => {
    let interval: any;
    if (sessionStartTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - sessionStartTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const loadPlans = async () => {
    const plans = await api.getPlans();
    setPlans(plans);
  };

  const startSession = (plan: WorkoutPlan) => {
    setSelectedPlan(plan);
    setCompletedSets(0);
    setSessionStartTime(Date.now());
    toast.success('Treino Iniciado!', {
      description: `Protocolo ${plan.id} ativado. Bom treino!`,
      style: { background: '#000', border: '1px solid #22d3ee', color: '#fff' }
    });
  };

  const totalSetsInPlan = selectedPlan?.exercises.reduce((acc, ex) => acc + (ex.target_sets || 1), 0) || 0;
  const progressPercentage = totalSetsInPlan > 0 ? Math.round((completedSets / totalSetsInPlan) * 100) : 0;

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!selectedPlan) {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="mb-6">
          <h2 className="text-xs uppercase tracking-[0.4em] font-black text-white/20 mb-2">Execução Diária</h2>
          <div className="flex items-center gap-2 text-neon-cyan/50 text-[10px] font-bold">
            <Play size={12} fill="currentColor" fillOpacity={0.5} />
            <span>SISTEMA DE LOG EM TEMPO REAL</span>
          </div>
        </header>

        <div className="grid gap-4">
          {plans.map((plan) => (
            <motion.button
              key={plan.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startSession(plan)}
              className="glass rounded-[32px] p-6 text-left relative overflow-hidden group border-white/5 hover:border-neon-cyan/20 transition-all flex justify-between items-center"
            >
              <div>
                <div className="text-[10px] uppercase tracking-widest font-bold text-neon-cyan mb-1">PROTOCOLO {plan.id}</div>
                <div className="text-lg font-bold text-white mb-2">{plan.label}</div>
                <div className="flex gap-4 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                  <span>{plan.exercises.length} Exercícios</span>
                  <span>~45 MIN</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-neon-cyan/10 flex items-center justify-center text-neon-cyan group-hover:bg-neon-cyan group-hover:text-black transition-all">
                <Play size={20} fill="currentColor" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <header className="space-y-6">
        <div className="flex justify-between items-center">
          <button
            onClick={() => setSelectedPlan(null)}
            className="p-3 glass rounded-2xl text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Tempo Decorrido</div>
            <div className="text-2xl font-mono text-neon-cyan tabular-nums leading-none">
              {formatTime(elapsedTime)}
            </div>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Status</div>
            <div className="text-xs font-bold text-emerald-500 flex items-center gap-1">
              {completedSets}/{totalSetsInPlan} SETS
            </div>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="glass rounded-3xl p-5 relative overflow-hidden group border-white/5">
          <div className="flex justify-between items-end mb-3 px-1">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Intensidade da Sessão</span>
              <div className="text-lg font-bold text-white leading-none mt-1">
                {progressPercentage}% <span className="text-[10px] text-zinc-500 uppercase font-medium">Concluído</span>
              </div>
            </div>
            <div className="text-[10px] font-mono text-neon-cyan">{completedSets} de {totalSetsInPlan} Séries</div>
          </div>
          <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden border border-white/5 shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ type: "spring", stiffness: 50, damping: 20 }}
              className="h-full bg-gradient-to-r from-neon-violet to-neon-cyan shadow-[0_0_15px_rgba(34,211,238,0.5)] relative"
            >
              <div className="absolute top-0 right-0 h-full w-12 bg-gradient-to-r from-transparent to-white/20 animate-pulse" />
            </motion.div>
          </div>
        </div>
      </header>

      <div className="space-y-6 pb-20">
        {selectedPlan.exercises.map((ex) => (
          <ExerciseCard
            key={ex.id}
            exerciseName={ex.name}
            exerciseId={ex.id}
            planId={selectedPlan.id}
            type={ex.type}
            totalSets={ex.target_sets}
            targetReps={ex.target_reps}
            targetWeight={ex.target_weight}
            targetDuration={ex.duration_minutes}
            onSetComplete={() => setCompletedSets(prev => prev + 1)}
          />
        ))}

        <button
          onClick={() => {
            if (progressPercentage < 100) {
              if (!confirm('O treino ainda não foi concluído. Deseja finalizar mesmo assim?')) return;
            }
            toast.success('Treino Finalizado!', {
              description: 'Todos os logs foram salvos com sucesso.',
              style: { background: '#000', border: '1px solid #10b981', color: '#fff' }
            });
            setSelectedPlan(null);
            setSessionStartTime(null);
          }}
          className="w-full bg-emerald-500 text-black py-5 rounded-[24px] font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-emerald-400 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] mt-12"
        >
          Finalizar Sessão
          <CheckCircle2 size={20} />
        </button>
      </div>
    </div>
  );
}
