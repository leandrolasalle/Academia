import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserProfile, WeightEntry, WorkoutPlan, ExerciseLog } from '../types';

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
  const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn("Supabase URL or Key is missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file or Secrets panel.");
    }
    return null;
  }

  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  
  return supabaseInstance;
}

function getSupabaseClient(): SupabaseClient {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('Supabase client is not initialized. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export const api = {
  getProfile: async (): Promise<UserProfile | null> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('user_profiles').select('*').limit(1).maybeSingle();
    if (error) {
      console.warn("Nenhum perfil encontrado.", error.message);
      return null;
    }
    return data as UserProfile | null;
  },
  
  updateProfile: async (updates: Partial<UserProfile>) => {
    const supabase = getSupabaseClient();
    const { data: profile, error: profileError } = await supabase.from('user_profiles').select('id').limit(1).maybeSingle();
    if (profileError) {
      console.error(profileError);
    }

    if (profile?.id) {
      const { error } = await supabase.from('user_profiles').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', profile.id);
      if (error) console.error(error);
    } else {
      const { error } = await supabase.from('user_profiles').insert([{ ...updates, height: updates.height || 180, current_weight: updates.current_weight || 80 }]);
      if (error) console.error(error);
    }

    if (updates.current_weight !== undefined) {
      await supabase.from('weight_entries').insert([{ weight: updates.current_weight, date: new Date().toISOString().split('T')[0] }]);
    }
  },

  getWeightHistory: async (): Promise<WeightEntry[]> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('weight_entries').select('*').order('date', { ascending: true });
    if (error) {
      console.error(error);
      return [];
    }
    return data as WeightEntry[];
  },

  getPlans: async (): Promise<WorkoutPlan[]> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('workout_plans').select('*, exercises(*)');
    if (error) {
      console.error(error);
      return [];
    }
    return data as WorkoutPlan[];
  },

  getExerciseHistory: async (exerciseName: string) => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('exercise_logs').select('created_at, weight_used').eq('exercise_name', exerciseName).order('created_at', { ascending: true }).limit(10);
    if (error) {
      console.error(error);
      return [];
    }
    return data.map((l: any) => ({
      date: new Date(l.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      weight: l.weight_used
    }));
  },

  saveLog: async (log: any) => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('exercise_logs').insert([log]);
    if (error) {
      console.error(error);
      throw error;
    }
  },
  
  savePlans: async (plans: Record<string, WorkoutPlan>) => {
    const supabase = getSupabaseClient();
    const plansArray = Object.values(plans).map(p => ({ id: p.id, label: p.label }));
    
    console.log('Plans to save:', plansArray);
    
    // Upsert plans
    const { error: plansError } = await supabase.from('workout_plans').upsert(plansArray);
    if (plansError) {
      console.error('Plans error:', plansError);
      throw plansError;
    }

    // Flatten exercises
    const exercisesArray = Object.values(plans).flatMap(p => 
      p.exercises.map(ex => {
        const payload: any = {
          workout_plan_id: p.id,
          name: ex.name,
          type: ex.type,
          target_sets: ex.target_sets,
          target_reps: ex.target_reps,
          target_weight: ex.target_weight,
          rest_seconds: ex.rest_seconds,
          duration_minutes: ex.duration_minutes,
          distance_km: ex.distance_km
        };
        if (ex.id) {
          payload.id = ex.id;
        }
        return payload;
      })
    );
    
    console.log('Exercises to save:', exercisesArray);
    
    // To ensure exact sync, we delete existing exercises and insert the new ones
    await supabase.from('exercises').delete().in('workout_plan_id', plansArray.map(p => p.id));
    if (exercisesArray.length > 0) {
       const { error: exError } = await supabase.from('exercises').insert(exercisesArray);
       if (exError) {
         console.error('Exercises error:', exError);
         throw exError;
       }
    }
  }
};
