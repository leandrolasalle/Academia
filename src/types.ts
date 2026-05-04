export interface UserProfile {
  id?: string;
  height: number;
  current_weight: number;
  updated_at?: string;
}

export interface WeightEntry {
  id?: string;
  weight: number;
  date: string;
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  type: 'strength' | 'cardio';
  target_sets?: number;
  target_reps?: string;
  rest_seconds?: number;
  duration_minutes?: number;
  distance_km?: number;
  target_weight?: number;
}

export interface WorkoutPlan {
  id: string; // A, B, C, D, E
  label: string;
  exercises: ExerciseDefinition[];
}

export interface ExerciseLog {
  id?: string;
  exercise_name: string;
  plan_id: string;
  weight_used: number;
  reps_done: number;
  set_number: number;
  created_at?: string;
}
