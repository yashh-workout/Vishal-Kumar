
import { UserStats, WorkoutSession, Achievement } from '../types';
import { getGamificationStats, saveGamificationStats, getLocalDateKey } from './storage';
import { LEVEL_THRESHOLDS, ACHIEVEMENTS_LIST } from '../constants';

// --- STREAK LOGIC ---
const updateStreak = (stats: UserStats, workoutDateKey: string): UserStats => {
    const todayKey = getLocalDateKey(new Date());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getLocalDateKey(yesterday);

    if (stats.lastWorkoutDate === workoutDateKey) {
        // Already logged today
        return stats;
    }

    if (stats.lastWorkoutDate === yesterdayKey) {
        // Continued streak
        stats.currentStreak += 1;
    } else if (workoutDateKey === todayKey && stats.lastWorkoutDate !== yesterdayKey) {
        // Streak broken
        stats.currentStreak = 1;
    } else {
        // Retroactive logging or gap logic
        if (workoutDateKey > stats.lastWorkoutDate) {
             const d1 = new Date(stats.lastWorkoutDate);
             const d2 = new Date(workoutDateKey);
             // Safety check for invalid dates
             if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
                 const diffTime = Math.abs(d2.getTime() - d1.getTime());
                 const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                 
                 if (diffDays === 1) {
                     stats.currentStreak += 1;
                 } else {
                     stats.currentStreak = 1;
                 }
             } else {
                 stats.currentStreak = 1; // Default reset if dates invalid
             }
        }
    }

    if (stats.currentStreak > stats.longestStreak) {
        stats.longestStreak = stats.currentStreak;
    }
    
    stats.lastWorkoutDate = workoutDateKey;
    return stats;
};

// --- XP LOGIC ---
const calculateXP = (workout: WorkoutSession): number => {
    let xp = 0;
    // 1 XP per minute of exercise
    xp += Math.floor(workout.durationSeconds / 60);
    // 1 XP per 100kg lifted
    xp += Math.floor(workout.volume / 100);
    // 10 XP base for finishing
    xp += 10;
    
    return xp;
};

const updateLevel = (stats: UserStats, earnedXP: number): { stats: UserStats, leveledUp: boolean, newLevel: number } => {
    stats.currentXP += earnedXP;
    
    let leveledUp = false;
    let newLevel = stats.level;

    let nextThreshold = LEVEL_THRESHOLDS[stats.level + 1];
    
    while (nextThreshold && stats.currentXP >= nextThreshold) {
        stats.level += 1;
        leveledUp = true;
        nextThreshold = LEVEL_THRESHOLDS[stats.level + 1];
    }
    
    stats.nextLevelXP = nextThreshold || stats.currentXP * 1.5; 
    
    return { stats, leveledUp, newLevel: stats.level };
};

// --- ACHIEVEMENT LOGIC ---
const checkAchievements = (stats: UserStats, workout: WorkoutSession): Achievement[] => {
    const unlockedNow: Achievement[] = [];
    
    // Safety check: ensure achievements is an array
    if (!Array.isArray(stats.achievements)) {
        stats.achievements = [];
    }

    const completedIds = new Set(stats.achievements);

    ACHIEVEMENTS_LIST.forEach(ach => {
        if (completedIds.has(ach.id)) return; 

        let unlocked = false;

        try {
            switch(ach.id) {
                case 'first_step':
                    if (stats.totalWorkouts >= 1) unlocked = true;
                    break;
                case 'on_fire':
                    if (stats.currentStreak >= 3) unlocked = true;
                    break;
                case 'week_warrior':
                    if (stats.currentStreak >= 7) unlocked = true;
                    break;
                case 'month_master':
                    if (stats.currentStreak >= 30) unlocked = true;
                    break;
                case 'heavy_hitter':
                    if (workout.volume >= 10000) unlocked = true;
                    break;
                case 'marathon':
                    if (workout.durationSeconds >= 5400) unlocked = true;
                    break;
                case 'early_bird':
                    if (new Date(workout.startTime).getHours() < 8) unlocked = true;
                    break;
                case 'night_owl':
                    if (new Date(workout.startTime).getHours() >= 22) unlocked = true;
                    break;
                case 'century_club':
                    if (stats.totalWorkouts >= 100) unlocked = true;
                    break;
            }
        } catch (e) {
            console.error("Error checking achievement", ach.id, e);
        }

        if (unlocked) {
            stats.achievements.push(ach.id);
            unlockedNow.push({ ...ach, condition: () => true, unlockedAt: Date.now() });
        }
    });

    return unlockedNow;
};

// --- MAIN PROCESSOR ---
export const processWorkoutGamification = (workout: WorkoutSession): { 
    xpEarned: number, 
    leveledUp: boolean, 
    newLevel: number,
    unlockedAchievements: Achievement[] 
} => {
    let stats = getGamificationStats();
    
    // 1. Update Streak & Count
    const workoutDateKey = getLocalDateKey(new Date(workout.startTime));
    stats = updateStreak(stats, workoutDateKey);
    stats.totalWorkouts += 1;

    // 2. XP & Level
    const xpEarned = calculateXP(workout);
    const levelResult = updateLevel(stats, xpEarned);
    stats = levelResult.stats;

    // 3. Achievements
    const unlocked = checkAchievements(stats, workout);

    // 4. Save
    saveGamificationStats(stats);

    return {
        xpEarned,
        leveledUp: levelResult.leveledUp,
        newLevel: levelResult.newLevel,
        unlockedAchievements: unlocked
    };
};
