import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Settings2, Save } from 'lucide-react';
import { WorkoutPlan, ExerciseDefinition } from '../types';
import { api } from '../lib/supabase';
import { toast } from 'sonner';

export default function PlanEditorModule() {
  const [activePlanId, setActivePlanId] = useState('A');
  const [isSaving, setIsSaving] = useState(false);
  const [plans, setPlans] = useState<Record<string, WorkoutPlan>>({
    'A': { id: 'A', label: 'Treino A', exercises: [] },
    'B': { id: 'B', label: 'Treino B', exercises: [] },
    'C': { id: 'C', label: 'Treino C', exercises: [] },
    'D': { id: 'D', label: 'Treino D', exercises: [] },
    'E': { id: 'E', label: 'Treino E', exercises: [] },
  });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    const data = await api.getPlans();
    if (data && data.length > 0) {
      const plansMap: Record<string, WorkoutPlan> = {};
      data.forEach(p => {
        plansMap[p.id] = p;
      });
      // Fill missing ones with empty so tabs still work
      ['A', 'B', 'C', 'D', 'E'].forEach(id => {
        if (!plansMap[id]) plansMap[id] = { id, label: `Treino ${id}`, exercises: [] };
      });
      setPlans(plansMap);
    }
  };

  const addExercise = (planId: string, type: 'strength' | 'cardio' = 'strength') => {
    const newEx = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      type,
      target_sets: type === 'strength' ? 4 : undefined,
      target_reps: type === 'strength' ? '12' : undefined,
      target_weight: type === 'strength' ? 0 : undefined,
      rest_seconds: type === 'strength' ? 60 : undefined,
      duration_minutes: type === 'cardio' ? 20 : undefined,
    } as ExerciseDefinition & { target_weight?: number; distance_km?: number };

    setPlans(prev => ({
      ...prev,
      [planId]: {
        ...prev[planId],
        exercises: [...prev[planId].exercises, newEx as ExerciseDefinition]
      }
    }));
  };

  const updateExercise = (planId: string, exId: string, field: keyof ExerciseDefinition | 'target_weight' | 'distance_km', value: any) => {
    setPlans(prev => ({
      ...prev,
      [planId]: {
        ...prev[planId],
        exercises: prev[planId].exercises.map(ex => {
          if (ex.id === exId) {
            if (field === 'type') {
              return value === 'strength'
                ? { ...ex, type: 'strength', target_sets: ex.target_sets || 4, target_reps: ex.target_reps || '12', rest_seconds: ex.rest_seconds || 60, target_weight: (ex as any).target_weight || 0 }
                : { ...ex, type: 'cardio', duration_minutes: ex.duration_minutes || 20 };
            }
            return { ...ex, [field]: value } as ExerciseDefinition;
          }
          return ex;
        })
      }
    }));
  };

  const removeExercise = (planId: string, exId: string) => {
    setPlans(prev => ({
      ...prev,
      [planId]: {
        ...prev[planId],
        exercises: prev[planId].exercises.filter(ex => ex.id !== exId)
      }
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.savePlans(plans);
      toast.success('Ficha atualizada com sucesso!', {
        description: `Alterações persistidas no banco de dados.`,
        style: { background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '16px' }
      });
    } catch (e) {
      toast.error('Erro ao salvar ficha');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-6">
        <h2 className="text-xs uppercase tracking-[0.4em] font-black text-white/20 mb-2">Estrutura de Treinamento</h2>
        <div className="flex items-center gap-2 text-neon-violet/50 text-[10px] font-bold">
          <Settings2 size={12} />
          <span>CONFIGURAÇÃO DE MACROCICLO</span>
        </div>
      </header>

      {/* Plan Selector */}
      <div className="flex gap-2 p-1 glass-dark rounded-2xl overflow-x-auto no-scrollbar">
        {['A', 'B', 'C', 'D', 'E'].map((id) => (
          <button
            key={id}
            onClick={() => setActivePlanId(id)}
            className={`flex-1 min-w-[50px] py-3 rounded-xl font-mono text-sm transition-all duration-300 ${activePlanId === id
              ? 'bg-neon-violet text-white shadow-[0_0_15px_rgba(188,19,254,0.4)]'
              : 'text-zinc-500 hover:text-zinc-300'
              }`}
          >
            {id}
          </button>
        ))}
      </div>

      {/* Exercise List */}
      <div className="space-y-4">
        {plans[activePlanId].exercises.map((ex) => (
          <motion.div
            layout
            key={ex.id}
            className={`glass rounded-3xl p-5 relative group border-l-4 ${ex.type === 'cardio' ? 'border-l-neon-violet' : 'border-l-neon-cyan'}`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex gap-4">
                <input
                  value={ex.name}
                  onChange={(e) => updateExercise(activePlanId, ex.id, 'name', e.target.value)}
                  placeholder={ex.type === 'strength' ? 'Nome do Exercício' : 'Atividade Cardio (ex: Esteira)'}
                  className={`flex-1 bg-white/[0.02] border border-white/[0.04] rounded-[14px] px-4 py-3 text-sm focus:bg-white/[0.05] focus:outline-none placeholder:text-zinc-600 transition-all ${ex.type === 'cardio' ? 'focus:border-neon-violet/30' : 'focus:border-neon-cyan/30'
                    }`}
                />
                <button
                  onClick={() => removeExercise(activePlanId, ex.id)}
                  className="p-3 text-rose-500/40 hover:text-rose-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => updateExercise(activePlanId, ex.id, 'type', 'strength')}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${ex.type === 'strength' ? 'bg-neon-cyan text-black' : 'bg-white/5 text-zinc-500'}`}
                >
                  Musculação
                </button>
                <button
                  onClick={() => updateExercise(activePlanId, ex.id, 'type', 'cardio')}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${ex.type === 'cardio' ? 'bg-neon-violet text-white' : 'bg-white/5 text-zinc-500'}`}
                >
                  Cardio
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {ex.type === 'strength' ? (
                  <>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold ml-1">Séries</label>
                      <input
                        type="number"
                        value={ex.target_sets || ''}
                        onChange={(e) => updateExercise(activePlanId, ex.id, 'target_sets', parseInt(e.target.value) || 0)}
                        className="w-full bg-white/[0.02] border border-white/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-mono text-zinc-200 focus:bg-white/[0.05] focus:border-neon-cyan/30 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold ml-1">Reps</label>
                      <input
                        value={ex.target_reps || ''}
                        onChange={(e) => updateExercise(activePlanId, ex.id, 'target_reps', e.target.value)}
                        className="w-full bg-white/[0.02] border border-white/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-mono text-zinc-200 focus:bg-white/[0.05] focus:border-neon-cyan/30 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold ml-1">Peso(kg)</label>
                      <input
                        type="number"
                        value={ex.target_weight || ''}
                        onChange={(e) => updateExercise(activePlanId, ex.id, 'target_weight', parseFloat(e.target.value) || 0)}
                        className="w-full bg-white/[0.02] border border-white/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-mono text-zinc-200 focus:bg-white/[0.05] focus:border-neon-cyan/30 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold ml-1">Desc(s)</label>
                      <input
                        type="number"
                        value={ex.rest_seconds || ''}
                        onChange={(e) => updateExercise(activePlanId, ex.id, 'rest_seconds', parseInt(e.target.value) || 0)}
                        className="w-full bg-white/[0.02] border border-white/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-mono text-zinc-200 focus:bg-white/[0.05] focus:border-neon-cyan/30 focus:outline-none transition-all"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold ml-1">Tempo (min)</label>
                      <input
                        type="number"
                        value={ex.duration_minutes || ''}
                        onChange={(e) => updateExercise(activePlanId, ex.id, 'duration_minutes', parseInt(e.target.value) || 0)}
                        className="w-full bg-white/[0.02] border border-white/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-mono text-zinc-200 focus:bg-white/[0.05] focus:border-neon-violet/30 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold ml-1">Dist (km)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={ex.distance_km || ''}
                        onChange={(e) => updateExercise(activePlanId, ex.id, 'distance_km', parseFloat(e.target.value) || 0)}
                        className="w-full bg-white/[0.02] border border-white/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-mono text-zinc-200 focus:bg-white/[0.05] focus:border-neon-violet/30 focus:outline-none transition-all"
                        placeholder="Opcional"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ))}

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => addExercise(activePlanId, 'strength')}
            className="py-5 border border-dashed border-white/[0.05] rounded-3xl text-zinc-500 hover:text-neon-cyan hover:border-neon-cyan/20 hover:bg-neon-cyan/[0.02] transition-all flex flex-col items-center gap-2 group"
          >
            <Plus size={20} className="group-hover:scale-110 transition-transform" />
            <span className="text-[9px] uppercase tracking-[0.2em] font-bold">Musculação</span>
          </button>
          <button
            onClick={() => addExercise(activePlanId, 'cardio')}
            className="py-5 border border-dashed border-white/[0.05] rounded-3xl text-zinc-500 hover:text-neon-violet hover:border-neon-violet/20 hover:bg-neon-violet/[0.02] transition-all flex flex-col items-center gap-2 group"
          >
            <Plus size={20} className="group-hover:scale-110 transition-transform" />
            <span className="text-[9px] uppercase tracking-[0.2em] font-bold">Cardio</span>
          </button>
        </div>
      </div>

      <div className="pt-8">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`w-full py-4 rounded-2xl font-semibold text-[15px] flex items-center justify-center gap-2 transition-all shadow-xl ${isSaving ? 'bg-white/50 cursor-not-allowed' : 'bg-white hover:bg-zinc-200 text-black'}`}
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
          ) : (
            <Save size={18} strokeWidth={2} />
          )}
          {isSaving ? 'Salvando...' : 'Salvar Configurações'}
        </button>
      </div>
    </div>
  );
}
