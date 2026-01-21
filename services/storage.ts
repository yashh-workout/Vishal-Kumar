
import { STORAGE_KEYS, DEFAULT_EXERCISES, LEVEL_THRESHOLDS } from '../constants';
import { WorkoutSession, Exercise, Routine, WorkoutSet, MeasurementLog, NutritionDay, NutritionEntry, UserStats, SideQuest, SideQuestTemplate, ProteinPreset } from '../types';

// --- DATE HELPER (CRITICAL FOR SYNC) ---
export const getLocalDateKey = (d: Date = new Date()): string => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Helper to deep sanitize workout structures to prevent "undefined reading length"
const sanitizeWorkout = (w: any): WorkoutSession => {
    const defaultWorkout: WorkoutSession = {
        id: Date.now().toString(),
        name: 'Recovered Workout',
        startTime: Date.now(),
        durationSeconds: 0,
        volume: 0,
        exercises: []
    };

    if (!w || typeof w !== 'object') return defaultWorkout;

    // Ensure exercises is an array
    const exercises = Array.isArray(w.exercises) ? w.exercises : [];

    return {
        ...defaultWorkout, // Apply defaults first
        ...w, // Override with existing data
        exercises: exercises
            .filter((e: any) => e !== null && typeof e === 'object') // Remove nulls
            .map((e: any) => ({
                ...e,
                // Ensure sets is an array
                sets: Array.isArray(e.sets) ? e.sets : []
            }))
    };
};

const sanitizeSideQuest = (q: any): SideQuest => {
    if (!q || typeof q !== 'object') return null as any;
    return {
        ...q,
        position: (q.position && typeof q.position.x === 'number') ? q.position : { x: 50, y: 150 },
        currentReps: typeof q.currentReps === 'number' ? q.currentReps : 0,
        targetReps: typeof q.targetReps === 'number' ? q.targetReps : 100,
        setsCompleted: typeof q.setsCompleted === 'number' ? q.setsCompleted : 0
    };
};

// Helper for safe list parsing
// FILTERS NULLS to prevent crashes in UI maps
const safeParseList = <T>(stored: string | null): T[] => {
    if (!stored) return [];
    try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
            // Filter out null/undefined items to strictly return T[]
            return parsed.filter(item => item !== null && item !== undefined);
        }
        return [];
    } catch (e) {
        console.warn("Storage corruption detected, resetting list to empty", e);
        return [];
    }
};

// Exercises
export const getExercises = (): Exercise[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.EXERCISES);
  let currentExercises: Exercise[] = [];
  
  try {
     const parsed = stored ? JSON.parse(stored) : null;
     if (Array.isArray(parsed)) currentExercises = parsed;
  } catch (e) {
     console.error("Error parsing exercises", e);
  }

  // LIBRARY SYNC LOGIC v14 - Force update muscle groups and add missing items
  const hasSyncedV14 = localStorage.getItem('beast_library_v14');
  
  if (!hasSyncedV14) {
    const currentMap = new Map(currentExercises.map(e => [e.id, e]));
    const merged: Exercise[] = [];
    const processedIds = new Set<string>();

    DEFAULT_EXERCISES.forEach(def => {
      const existing = currentMap.get(def.id);
      if (existing) {
        // FORCE UPDATE muscleGroup, secondaryMuscles, and equipment for migration
        merged.push({ 
             ...existing, 
             muscleGroup: def.muscleGroup, 
             secondaryMuscles: def.secondaryMuscles,
             equipment: def.equipment, // Ensure equipment is synced
             gifUrl: def.gifUrl || existing.gifUrl 
        });
      } else {
        merged.push(def);
      }
      processedIds.add(def.id);
    });

    // Keep user's custom exercises
    currentExercises.forEach(ex => {
      if (!processedIds.has(ex.id)) {
        merged.push(ex);
      }
    });

    const final = merged.sort((a, b) => a.name.localeCompare(b.name));
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(final));
    localStorage.setItem('beast_library_v14', 'true');
    return final;
  }

  if (currentExercises.length === 0) {
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(DEFAULT_EXERCISES));
    return DEFAULT_EXERCISES;
  }

  return currentExercises;
};

export const saveExercise = (exercise: Exercise): void => {
  const current = getExercises();
  const updated = [...current, exercise];
  localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(updated));
};

// Workouts (History)
export const getWorkouts = (): WorkoutSession[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
  const data = safeParseList(stored);
  return data.map((w: any) => sanitizeWorkout(w));
};

export const saveWorkout = (workout: WorkoutSession): void => {
  const current = getWorkouts();
  const index = current.findIndex(w => w.id === workout.id);
  
  if (index >= 0) {
      // Update existing
      const updated = [...current];
      updated[index] = workout;
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(updated));
  } else {
      // Create new (Prepend for chronological order)
      const updated = [workout, ...current];
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(updated));
  }
};

export const deleteWorkout = (id: string): void => {
  const current = getWorkouts();
  const updated = current.filter(w => w.id !== id);
  localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(updated));
};

export const getLastExercisePerformance = (exerciseId: string): WorkoutSet[] | null => {
  const workouts = getWorkouts();
  for (const workout of workouts) {
    const ex = workout.exercises?.find(e => e.exerciseId === exerciseId);
    if (ex && ex.sets) {
      return ex.sets.filter(s => s.completed);
    }
  }
  return null;
};

// Routines
export const getRoutines = (): Routine[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.ROUTINES);
  const data = safeParseList(stored);
  // Ensure exercises array exists
  return data.map((r: any) => ({
      ...r,
      exercises: Array.isArray(r.exercises) ? r.exercises : []
  }));
};

export const saveRoutine = (routine: Routine): void => {
  const current = getRoutines();
  const index = current.findIndex(r => r.id === routine.id);
  let updated;
  if (index >= 0) {
     updated = [...current];
     updated[index] = routine;
  } else {
     updated = [...current, routine];
  }
  localStorage.setItem(STORAGE_KEYS.ROUTINES, JSON.stringify(updated));
};

export const deleteRoutine = (id: string): void => {
  const current = getRoutines();
  const updated = current.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.ROUTINES, JSON.stringify(updated));
};

// Active Workout
export const getActiveWorkout = (): WorkoutSession | null => {
  const stored = localStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT);
  if (!stored) return null;
  try {
    const w = JSON.parse(stored);
    return sanitizeWorkout(w);
  } catch {
    return null;
  }
};

export const saveActiveWorkout = (workout: WorkoutSession | null): void => {
  if (workout) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKOUT, JSON.stringify(workout));
  } else {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT);
  }
};

// Active Side Quests
export const getSideQuests = (): SideQuest[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.SIDE_QUESTS);
    const list = safeParseList<SideQuest>(stored);
    return list.map(sanitizeSideQuest).filter(q => q !== null);
};

export const saveSideQuests = (quests: SideQuest[]): void => {
    localStorage.setItem(STORAGE_KEYS.SIDE_QUESTS, JSON.stringify(quests));
};

// Custom Quest Templates
export const getCustomQuestTemplates = (): SideQuestTemplate[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.CUSTOM_QUESTS);
    return safeParseList<SideQuestTemplate>(stored);
};

export const saveCustomQuestTemplate = (template: SideQuestTemplate): void => {
    const current = getCustomQuestTemplates();
    const updated = [...current, template];
    localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTS, JSON.stringify(updated));
};

export const deleteCustomQuestTemplate = (id: string): void => {
    const current = getCustomQuestTemplates();
    const updated = current.filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTS, JSON.stringify(updated));
};

// Measurements
export const getMeasurements = (): MeasurementLog[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.MEASUREMENTS);
    return safeParseList<MeasurementLog>(stored);
};

export const saveMeasurement = (log: MeasurementLog): void => {
    const current = getMeasurements();
    const updated = [...current, log].sort((a, b) => b.date - a.date);
    localStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(updated));
};

export const deleteMeasurement = (id: string): void => {
    const current = getMeasurements();
    const updated = current.filter(m => m.id !== id);
    localStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(updated));
};

// Nutrition
export const getNutritionLogs = (): NutritionDay[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.NUTRITION_LOGS);
  const data = safeParseList(stored);
  // Ensure robustness of nested arrays
  return data.map((d: any) => ({
      ...d,
      entries: Array.isArray(d.entries) ? d.entries : []
  }));
};

export const getNutritionDay = (dateKey: string): NutritionDay => {
  const logs = getNutritionLogs();
  const day = logs.find(d => d.dateKey === dateKey);
  if (day) {
      if (!Array.isArray(day.entries)) day.entries = []; // Extra check
      return day;
  }

  return {
    dateKey,
    entries: [],
    proteinGoal: getNutritionGoal(),
    calorieGoal: 2500
  };
};

export const addNutritionEntry = (dateKey: string, entry: NutritionEntry): void => {
  const logs = getNutritionLogs();
  const dayIndex = logs.findIndex(d => d.dateKey === dateKey);
  
  if (dayIndex >= 0) {
    if (!Array.isArray(logs[dayIndex].entries)) logs[dayIndex].entries = [];
    logs[dayIndex].entries.push(entry);
  } else {
    logs.push({
      dateKey,
      entries: [entry],
      proteinGoal: getNutritionGoal(),
      calorieGoal: 2500
    });
  }
  localStorage.setItem(STORAGE_KEYS.NUTRITION_LOGS, JSON.stringify(logs));
};

export const deleteNutritionEntry = (dateKey: string, entryId: string): void => {
  const logs = getNutritionLogs();
  const dayIndex = logs.findIndex(d => d.dateKey === dateKey);
  if (dayIndex >= 0 && Array.isArray(logs[dayIndex].entries)) {
    logs[dayIndex].entries = logs[dayIndex].entries.filter(e => e.id !== entryId);
    localStorage.setItem(STORAGE_KEYS.NUTRITION_LOGS, JSON.stringify(logs));
  }
};

export const getNutritionGoal = (): number => {
  const stored = localStorage.getItem(STORAGE_KEYS.NUTRITION_GOAL);
  return stored ? parseInt(stored) : 180;
};

export const saveNutritionGoal = (grams: number): void => {
  localStorage.setItem(STORAGE_KEYS.NUTRITION_GOAL, grams.toString());
};

// Protein Presets
const PROTEIN_PRESETS_KEY = 'beast_protein_presets';
const DEFAULT_PRESETS: ProteinPreset[] = [
    { id: 'p1', name: 'Whey Scoop', protein: 25, icon: '🥛' },
    { id: 'p2', name: 'Egg (L)', protein: 6, icon: '🥚' },
    { id: 'p3', name: 'Chicken 100g', protein: 31, icon: '🍗' },
    { id: 'p4', name: 'Meal', protein: 40, icon: '🍱' },
];

export const getProteinPresets = (): ProteinPreset[] => {
    const stored = localStorage.getItem(PROTEIN_PRESETS_KEY);
    if (!stored) {
        localStorage.setItem(PROTEIN_PRESETS_KEY, JSON.stringify(DEFAULT_PRESETS));
        return DEFAULT_PRESETS;
    }
    return safeParseList<ProteinPreset>(stored);
};

export const saveProteinPreset = (preset: ProteinPreset): void => {
    const current = getProteinPresets();
    const updated = [...current, preset];
    localStorage.setItem(PROTEIN_PRESETS_KEY, JSON.stringify(updated));
};

export const deleteProteinPreset = (id: string): void => {
    const current = getProteinPresets();
    const updated = current.filter(p => p.id !== id);
    localStorage.setItem(PROTEIN_PRESETS_KEY, JSON.stringify(updated));
};

// --- GAMIFICATION STATS ---
export const getGamificationStats = (): UserStats => {
    const stored = localStorage.getItem(STORAGE_KEYS.USER_STATS);
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            if (parsed && typeof parsed === 'object') {
                // Ensure schema integrity
                if (!Array.isArray(parsed.achievements)) parsed.achievements = [];
                if (typeof parsed.level !== 'number') parsed.level = 1;
                if (typeof parsed.currentXP !== 'number') parsed.currentXP = 0;
                return parsed;
            }
        } catch {
             // Fallthrough to default if corrupted
        }
    }

    return {
        level: 1,
        currentXP: 0,
        nextLevelXP: LEVEL_THRESHOLDS[2], // Level 2 Threshold
        currentStreak: 0,
        longestStreak: 0,
        lastWorkoutDate: '',
        totalWorkouts: 0,
        achievements: []
    };
};

export const saveGamificationStats = (stats: UserStats): void => {
    localStorage.setItem(STORAGE_KEYS.USER_STATS, JSON.stringify(stats));
};

// --- PROFILE PICTURE ---
export const getProfilePicture = (): string | null => {
    return localStorage.getItem('beast_profile_pic');
};

export const saveProfilePicture = (base64: string) => {
    localStorage.setItem('beast_profile_pic', base64);
};

// Utils
export const getStorageUsage = (): string => {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('beast_')) {
        const value = localStorage.getItem(key);
        if (value) total += (value.length + key.length) * 2;
    }
  }
  if (total > 1024 * 1024) return (total / (1024 * 1024)).toFixed(2) + ' MB';
  return (total / 1024).toFixed(2) + ' KB';
};

export const exportData = (): string => {
  const data: Record<string, any> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('beast_')) {
        const value = localStorage.getItem(key);
        if (value) {
            try { data[key] = JSON.parse(value); } catch (e) { data[key] = value; }
        }
    }
  }
  return JSON.stringify(data, null, 2);
};

export const importData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    if (typeof data !== 'object' || data === null) return false;
    let importedCount = 0;
    for (const key in data) {
      if (key.startsWith('beast_')) {
        const value = typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]);
        localStorage.setItem(key, value);
        importedCount++;
      }
    }
    return importedCount > 0;
  } catch (e) {
    return false;
  }
};

export const factoryReset = () => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('beast_')) {
            keysToRemove.push(key);
        }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    window.location.reload();
};
