
export enum MuscleGroup {
  CHEST = 'Chest',
  LATS = 'Lats',
  UPPER_BACK = 'Upper Back',
  LOWER_BACK = 'Lower Back',
  TRAPS = 'Traps',
  LEGS = 'Legs',
  SHOULDERS = 'Shoulders',
  ARMS = 'Arms',
  CORE = 'Core',
  CARDIO = 'Cardio',
  OTHER = 'Other'
}

export enum WeightUnit {
  KG = 'kg',
  LBS = 'lbs'
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup; // Primary Muscle
  secondaryMuscles?: MuscleGroup[]; // Secondary Muscles
  defaultRestSeconds?: number;
  gifUrl?: string; // URL to the demonstration GIF/Video
  instructions?: string[]; // Step-by-step instructions
  equipment?: string;
}

export interface WorkoutSet {
  id: string;
  reps: number | string;
  weight: number | string;
  rpe?: number; // Rate of Perceived Exertion (1-10)
  completed: boolean;
  type: 'warmup' | 'normal' | 'failure' | 'drop';
}

export interface WorkoutExercise {
  id: string; // Unique instance ID
  exerciseId: string;
  sets: WorkoutSet[];
  notes?: string;
}

export type EnergyLevel = 'low' | 'normal' | 'high';

export interface WorkoutSession {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  exercises: WorkoutExercise[];
  volume: number; // Total volume lifted
  durationSeconds: number;
  color?: string; // Hex code for routine color
  energyLevel?: EnergyLevel; // How the user felt
  postWorkoutAction?: string; // The "Extra" they did (e.g. "Neck & Jawline")
  isSideQuest?: boolean; // Flag to distinguish side quests
}

export interface Routine {
  id: string;
  name: string;
  color?: string; // Hex code for routine branding
  exercises: { 
    exerciseId: string; 
    targetSets: number; 
    targetReps: string;
    targetWeight?: string; // Added to store weight in routine
    targetRestSeconds?: number;
  }[];
}

export interface MeasurementLog {
  id: string;
  date: number;
  weight?: number;
  bodyFatPercentage?: number;
  
  // Circumference
  neck?: number;
  shoulders?: number;
  chest?: number;
  waist?: number;
  hips?: number;

  // Limbs (Left/Right)
  bicepsLeft?: number;
  bicepsRight?: number;
  forearmsLeft?: number;
  forearmsRight?: number;
  thighsLeft?: number;
  thighsRight?: number;
  calvesLeft?: number;
  calvesRight?: number;

  // Legacy fields (kept for backward compatibility if needed)
  arms?: number;
  thighs?: number;
  calves?: number;
  forearms?: number;

  notes?: string;
}

// Nutrition Types
export interface NutritionEntry {
  id: string;
  name: string;
  protein: number;
  calories: number;
  timestamp: number;
}

export interface ProteinPreset {
    id: string;
    name: string;
    protein: number;
    icon: string; // Emoji
}

export interface NutritionDay {
  dateKey: string; // YYYY-MM-DD
  entries: NutritionEntry[];
  proteinGoal: number;
  calorieGoal: number;
}

// AI Response Types
export interface AIGeneratedRoutine {
  routineName: string;
  description: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    restSeconds: number;
    muscleGroup: string;
  }[];
}

// --- GAMIFICATION TYPES ---
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon name or emoji
  unlockedAt?: number; // timestamp
  condition: (stats: UserStats, workout: WorkoutSession) => boolean;
}

export interface UserStats {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  currentStreak: number;
  longestStreak: number;
  lastWorkoutDate: string; // YYYY-MM-DD
  totalWorkouts: number;
  achievements: string[]; // Array of Achievement IDs
}

// --- SIDE QUEST TYPES ---
export interface SideQuest {
  id: string; // Unique instance ID
  templateId: string; // Ref to constant template
  name: string;
  icon: any; 
  color: string;
  targetReps: number;
  currentReps: number;
  setsCompleted: number;
  unit?: 'reps' | 'seconds'; // Unit of measurement
  position: { x: number, y: number }; // For draggable state
}

export interface SideQuestTemplate {
    id: string;
    name: string;
    icon: string;
    color: string;
    defaultTarget: number;
    unit: 'reps' | 'seconds';
    isCustom?: boolean;
}

// --- SOCIAL TYPES ---
export interface SocialUser {
    id: string;
    name: string;
    handle: string;
    avatar?: string;
    level: number;
    isFollowing: boolean;
    isFollower?: boolean;
    streak: number;
}

export interface SocialPost {
    id: string;
    userId: string;
    user: SocialUser;
    workoutName: string;
    timestamp: number;
    volume: number;
    duration: number;
    energy: EnergyLevel;
    exercises: { name: string, sets: string }[];
    likes: number;
    isLiked: boolean;
    protein?: number;
    rawExercises?: WorkoutExercise[]; // For detailed view
}
