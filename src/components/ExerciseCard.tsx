import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Dumbbell, History, BarChart2, MoreHorizontal, Trophy } from 'lucide-react';
import { api } from '../lib/supabase';
import EvolucaoCarga from './EvolucaoCarga';
import { toast } from 'sonner';

interface ExerciseCardProps {
  exerciseName: string;
  exerciseId?: string;
  planId?: string;
  totalSets?: number;
  targetReps?: string;
  targetWeight?: number;
  type?: 'strength' | 'cardio';
  targetDuration?: number;
  onSetComplete?: () => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exerciseName,
  exerciseId,
  planId,
  totalSets = 1,
  targetReps,
  targetWeight,
  type = 'strength',
  targetDuration,
  onSetComplete
}) => {
  const [currentSet, setCurrentSet] = useState(1);
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showEvolution, setShowEvolution] = useState(false);
  const [lastLogs, setLastLogs] = useState<{ weight: string; reps: string; duration?: string }[]>([]);

  useEffect(() => {
    // Pre-fill target reps
    if (targetReps) {
      const match = String(targetReps).match(/\d+/);
      if (match) setReps(match[0]);
      else setReps(String(targetReps));
    }

    // Pre-fill target weight if defined, otherwise fetch from history
    if (targetWeight !== undefined && targetWeight !== null) {
      setWeight(targetWeight.toString());
    } else {
      api.getExerciseHistory(exerciseName).then((history = []) => {
        if (history?.length > 0) {
          setWeight(history[history.length - 1].weight.toString());
        }
      });
    }
  }, [exerciseName, targetReps, targetWeight]);

  const maxPrevWeight = lastLogs.length > 0 ? Math.max(...lastLogs.map(l => parseFloat(l.weight) || 0)) : 0;
  const isCurrentPR = parseFloat(weight) > maxPrevWeight && lastLogs.length > 0;

  const handleSave = async () => {
    // For cardio, we might only need one "Concluir" action or per session
    if (type === 'strength' && (!weight || !reps)) return;
    if (type === 'cardio' && !reps && !weight) return; // In cardio context, reps could be speed/level and weight could be incline etc or just duration

    // Check for PR (Simple local check for now)
    const currentWeight = parseFloat(weight);
    const maxPrevWeight = lastLogs.length > 0 ? Math.max(...lastLogs.map(l => parseFloat(l.weight) || 0)) : 0;
    const isPR = currentWeight > maxPrevWeight && lastLogs.length > 0;

    // Haptic Feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }

    setIsSaving(true);
    if (isPR) {
      toast.success('NOVO RECORDE (PR)!', {
        description: `CARGA: ${weight}kg superou seus treinos anteriores!`,
        duration: 4000,
        icon: <Trophy className="text-amber-500" />
      });
    }

    // Optimistic UI update
    const newLog = type === 'strength'
      ? { weight, reps }
      : { weight: weight || '0', reps: reps || '0', duration: targetDuration?.toString() };

    setLastLogs([newLog, ...lastLogs].slice(0, 3));

    try {
      await api.saveLog({
        exercise_name: exerciseName,
        plan_id: planId || 'A',
        set_number: currentSet,
        weight_used: parseFloat(weight) || 0,
        reps_done: parseInt(reps) || 0,
      });

      if (onSetComplete) onSetComplete();
      if (currentSet < totalSets) {
        setCurrentSet(prev => prev + 1);
      }
      setWeight('');
      setReps('');
    } catch (err) {
      console.error('Unexpected error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-[32px] p-6 relative overflow-hidden group transition-all duration-500"
    >
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-white/90 mb-2 leading-tight">
              {exerciseName}
            </h3>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] uppercase tracking-[0.2em] font-bold px-2 py-1 rounded border ${type === 'cardio'
                  ? 'text-neon-violet bg-neon-violet/10 border-neon-violet/20'
                  : 'text-neon-cyan bg-neon-cyan/10 border-neon-cyan/20'
                }`}>
                {type === 'strength' ? `Série ${currentSet}/${totalSets}` : 'Cardio / Atividade'}
              </span>
              {type === 'cardio' && targetDuration && (
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 bg-white/5 px-2 py-1 rounded border border-white/5">
                  Meta: {targetDuration} min
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowEvolution(true)}
            className="text-zinc-500 hover:text-neon-cyan transition-colors p-2 glass rounded-xl hover:bg-neon-cyan/10"
          >
            <BarChart2 size={18} />
          </button>
        </div>

        <AnimatePresence>
          {showEvolution && (
            <EvolucaoCarga
              exerciseName={exerciseName}
              exerciseId={exerciseId}
              onClose={() => setShowEvolution(false)}
            />
          )}
        </AnimatePresence>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="space-y-2">
            <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold ml-1 flex justify-between">
              <span>{type === 'strength' ? 'Peso (kg)' : 'Carga/Nível'}</span>
              {isCurrentPR && (
                <motion.span
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-amber-500 flex items-center gap-1 animate-pulse"
                >
                  <Trophy size={10} />
                  NOVO PR
                </motion.span>
              )}
            </label>
            <div className="relative group/input">
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder={type === 'strength' ? '0.0' : 'Level'}
                className={`w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-4 font-mono text-2xl outline-none inner-shadow transition-all placeholder:text-white/5 ${type === 'cardio' ? 'text-neon-violet focus:border-neon-violet/30 focus:glow-violet' : 'text-neon-cyan focus:border-neon-cyan/30 focus:glow-cyan'
                  }`}
              />
              <div className={`absolute inset-0 rounded-2xl ring-1 blur-[2px] pointer-events-none opacity-0 group-focus-within/input:opacity-50 transition-opacity ${type === 'cardio' ? 'ring-neon-violet/30' : 'ring-neon-cyan/30'
                }`}></div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold ml-1">
              {type === 'strength' ? 'Repetições' : 'Tempo (min)'}
            </label>
            <div className="relative">
              <input
                type="number"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="0"
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-4 font-mono text-2xl text-zinc-300 outline-none inner-shadow focus:border-white/20 transition-all placeholder:text-white/5"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving || (type === 'strength' && (!weight || !reps))}
          className={`w-full py-4 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all duration-300 flex items-center justify-center gap-2 
            ${isSaving || (type === 'strength' && (!weight || !reps))
              ? 'bg-white/5 text-white/20 cursor-not-allowed'
              : type === 'cardio'
                ? 'bg-neon-violet text-white hover:bg-violet-400 shadow-[0_0_20px_rgba(188,19,254,0.3)] hover:scale-[1.01]'
                : 'bg-neon-cyan text-black hover:bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:scale-[1.01]'
            }`}
        >
          {isSaving ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className={`w-5 h-5 border-2 rounded-full ${type === 'cardio' ? 'border-white/20 border-t-white' : 'border-black/20 border-t-black'}`}
            />
          ) : (
            <>
              {type === 'cardio' ? 'REGISTRAR CARDIO' : 'CONCLUIR SÉRIE'}
              <Check size={18} strokeWidth={3} />
            </>
          )}
        </button>

        {/* History Preview */}
        <AnimatePresence>
          {lastLogs.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-8 pt-6 border-t border-white/5"
            >
              <div className="flex items-center gap-2 mb-4 text-zinc-500">
                <History size={14} />
                <span className="text-[10px] uppercase font-bold tracking-widest">Histórico Recente</span>
              </div>
              <div className="space-y-2">
                {lastLogs.map((log, i) => (
                  <div key={i} className="flex justify-between items-center text-xs font-mono text-zinc-400 bg-black/20 py-2 px-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-zinc-600 font-bold">{type === 'strength' ? `SET ${lastLogs.length - i}` : 'LOG'}</span>
                    <span className={type === 'cardio' ? 'text-neon-violet font-bold' : 'text-emerald-400/80'}>
                      {type === 'strength' ? `${log.weight}kg × ${log.reps}` : `${log.reps} min @ ${log.weight}`}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ExerciseCard;
