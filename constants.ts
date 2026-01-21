
import { Exercise, MuscleGroup, Achievement, SideQuestTemplate } from './types';

const BASE_URL_02 = 'https://fitnessprogramer.com/wp-content/uploads/2021/02';
const BASE_URL_04 = 'https://fitnessprogramer.com/wp-content/uploads/2021/04';
const BASE_URL_06 = 'https://fitnessprogramer.com/wp-content/uploads/2021/06';
const BASE_URL_09 = 'https://fitnessprogramer.com/wp-content/uploads/2021/09';

// Premium Neon Palette for Routines
export const ROUTINE_COLORS = [
  { hex: '#3b82f6', name: 'Blue' },      // blue-500
  { hex: '#ef4444', name: 'Red' },       // red-500
  { hex: '#10b981', name: 'Green' },     // emerald-500
  { hex: '#f59e0b', name: 'Orange' },    // amber-500
  { hex: '#8b5cf6', name: 'Purple' },    // violet-500
  { hex: '#ec4899', name: 'Pink' },      // pink-500
  { hex: '#06b6d4', name: 'Cyan' },      // cyan-500
  { hex: '#71717a', name: 'Zinc' },      // zinc-500
];

export const SIDE_QUEST_TEMPLATES: SideQuestTemplate[] = [
    { id: 'sq_pushups', name: 'Pushup Mastery', icon: '💪', color: 'from-blue-600 to-cyan-500', defaultTarget: 100, unit: 'reps' },
    { id: 'sq_neck_curls', name: 'Neck Curls', icon: '🦒', color: 'from-red-600 to-orange-500', defaultTarget: 50, unit: 'reps' },
    { id: 'sq_squats', name: 'Air Squats', icon: '🦵', color: 'from-purple-600 to-pink-500', defaultTarget: 100, unit: 'reps' },
    { id: 'sq_calf', name: 'Calf Raises', icon: '⛰️', color: 'from-emerald-600 to-green-500', defaultTarget: 200, unit: 'reps' },
    { id: 'sq_plank', name: 'Plank', icon: '⏱️', color: 'from-yellow-500 to-orange-400', defaultTarget: 60, unit: 'seconds' }, 
    { id: 'sq_pullups', name: 'Pull Ups', icon: '🦅', color: 'from-zinc-500 to-slate-400', defaultTarget: 25, unit: 'reps' },
];

export const QUEST_ICONS = [
    '💪', '🦵', '🧘', '🔥', '⚡', '🐉', '⚔️', '🛡️', '💀', '🎯', '🦍', '🌊', 
    '🏋️', '🚴', '🥊', '🤸', '🧗', '🏆', '💎', '🚀', '🦁', '🐺', '🦈', '🕷️'
];

export const QUEST_GRADIENTS = [
    'from-blue-600 to-cyan-500',
    'from-red-600 to-orange-500',
    'from-purple-600 to-pink-500',
    'from-emerald-600 to-green-500',
    'from-yellow-500 to-orange-400',
    'from-zinc-500 to-slate-400',
    'from-pink-600 to-rose-400',
    'from-indigo-600 to-violet-500'
];

export const LEVEL_THRESHOLDS = [
    0, 1000, 2500, 5000, 10000, 20000, 40000, 75000, 150000, 300000, 1000000
];

export const ACHIEVEMENTS_LIST: Omit<Achievement, 'condition'>[] = [
    { id: 'first_step', name: 'First Step', description: 'Complete your first workout', icon: '🦶' },
    { id: 'on_fire', name: 'On Fire', description: 'Reach a 3-day streak', icon: '🔥' },
    { id: 'week_warrior', name: 'Week Warrior', description: 'Reach a 7-day streak', icon: '⚔️' },
    { id: 'month_master', name: 'Consistency King', description: 'Reach a 30-day streak', icon: '👑' },
    { id: 'heavy_hitter', name: 'Heavy Hitter', description: 'Lift 10,000kg in a single session', icon: '🦍' },
    { id: 'marathon', name: 'Marathon', description: 'Workout for over 90 minutes', icon: '⏱️' },
    { id: 'early_bird', name: 'Early Bird', description: 'Finish a workout before 8 AM', icon: '🌅' },
    { id: 'night_owl', name: 'Night Owl', description: 'Finish a workout after 10 PM', icon: '🦉' },
    { id: 'century_club', name: 'Century Club', description: 'Complete 100 workouts', icon: '💯' },
    { id: 'volume_god', name: 'Volume God', description: 'Accumulate 1 Million kg total volume', icon: '🪐' }
];

export const STORAGE_KEYS = {
  WORKOUTS: 'beast_workouts',
  ROUTINES: 'beast_routines',
  EXERCISES: 'beast_exercises',
  ACTIVE_WORKOUT: 'beast_active_workout',
  MEASUREMENTS: 'beast_measurements',
  NUTRITION_LOGS: 'beast_nutrition_logs',
  NUTRITION_GOAL: 'beast_nutrition_goal',
  USER_STATS: 'beast_user_stats',
  SIDE_QUESTS: 'beast_side_quests',
  CUSTOM_QUESTS: 'beast_custom_quest_templates'
};

// --- EXERCISE LIBRARY ---
export const DEFAULT_EXERCISES: Exercise[] = [
  // === CHEST ===
  { id: 'bp_bar', name: 'Bench Press (Barbell)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00251201-Barbell-Bench-Press_Chest.mp4' },
  { id: 'bp_db', name: 'Bench Press (Dumbbell)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02891201-Dumbbell-Bench-Press_Chest.mp4' },
  { id: 'bp_inc_bar', name: 'Incline Bench Press (Barbell)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00471201-Barbell-Incline-Bench-Press_Chest.mp4' },
  { id: 'bp_inc_db', name: 'Incline Bench Press (Dumbbell)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03141201-Dumbbell-Incline-Bench-Press_Chest.mp4' },
  { id: 'bp_dec_bar', name: 'Decline Bench Press (Barbell)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00331201-Barbell-Decline-Bench-Press_Chest.mp4' },
  { id: 'bp_dec_db', name: 'Decline Bench Press (Dumbbell)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03011201-Dumbbell-Decline-Bench-Press_Chest.mp4' },
  { id: 'chest_fly_db', name: 'Chest Fly (Dumbbell)', muscleGroup: MuscleGroup.CHEST, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03081201-Dumbbell-Fly_Chest.mp4' },
  { id: 'chest_fly_cable', name: 'Cable Crossover', muscleGroup: MuscleGroup.CHEST, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12691201-Cable-Standing-Up-Straight-Crossovers_Chest.mp4' },
  { id: 'chest_fly_cable_low', name: 'Low Cable Crossover', muscleGroup: MuscleGroup.CHEST, equipment: 'Cable', gifUrl: `${BASE_URL_02}/Low-Cable-Crossover.gif` },
  { id: 'chest_fly_cable_single', name: 'Single Arm Cable Crossover', muscleGroup: MuscleGroup.CHEST, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/62191201-Cable-Standing-Single-Arm-Fly_Chest_.mp4' },
  { id: 'pec_deck', name: 'Pec Deck / Butterfly', muscleGroup: MuscleGroup.CHEST, equipment: 'Machine', gifUrl: `${BASE_URL_02}/Pec-Deck-Fly.gif` },
  { id: 'pushup', name: 'Push Up', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.SHOULDERS, MuscleGroup.CORE], equipment: 'Bodyweight', gifUrl: `${BASE_URL_02}/Push-Up.gif` },
  { id: 'pushup_weighted', name: 'Push Up (Weighted)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.SHOULDERS, MuscleGroup.CORE], gifUrl: `${BASE_URL_02}/Push-Up.gif` },
  { id: 'pushup_decline', name: 'Decline Push Up', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.SHOULDERS], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02791201-Decline-Push-Up_Chest.mp4' },
  { id: 'pushup_incline', name: 'Incline Push Up', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.SHOULDERS], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/37851201-Incline-Push-Up-(on-box).mp4' },
  { id: 'pushup_clap', name: 'Clap Push Up', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12731201-Clap-Push-Up_Plyometrics_Chest.mp4' },
  { id: 'pushup_diamond', name: 'Diamond Push Up', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02831201-Diamond-Push-up_Upper-Arms.mp4' },
  { id: 'pushup_one_arm', name: 'One Arm Push Up', muscleGroup: MuscleGroup.CHEST, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/07251201-Single-Arm-Push-up_Chest.mp4' },
  { id: 'pushup_ring', name: 'Ring Push Up', muscleGroup: MuscleGroup.CHEST, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08061201-Suspended-Push-Up_Chest_.mp4' },
  { id: 'dips_chest', name: 'Dips (Chest Focus)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.SHOULDERS], equipment: 'Bodyweight', gifUrl: `${BASE_URL_02}/Chest-Dips.gif` },
  { id: 'chest_press_mach', name: 'Chest Press (Machine)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.SHOULDERS], equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05761201-Lever-Chest-Press-(plate-loaded)_Chest.mp4' },
  { id: 'chest_press_iso', name: 'Iso-Lateral Chest Press', muscleGroup: MuscleGroup.CHEST, equipment: 'Machine' },
  { id: 'landmine_press', name: 'Landmine Press', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/50941201-Landmine-Single-Arm-Press_Shoulders_.mp4' },
  { id: 'floor_press_db', name: 'Floor Press (Dumbbell)', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/36681201-Dumbbell-Lying-on-Floor-Chest-Press_Chest.mp4' },
  { id: 'floor_press_bb', name: 'Floor Press (Barbell)', muscleGroup: MuscleGroup.CHEST, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/37241201-Barbell-Floor-Chest-Press_Chest_.mp4' },
  { id: 'svend_press', name: 'Svend Press / Plate Squeeze', muscleGroup: MuscleGroup.CHEST, equipment: 'Plate', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08561201-Weighted-Svend-Press_Chest.mp4' },
  { id: 'hex_press', name: 'Hex Press', muscleGroup: MuscleGroup.CHEST, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/36811201-Dumbbell-Squeeze-Bench-Press_Chest-FIX_.mp4' },
  { id: 'around_world', name: 'Around The World', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.SHOULDERS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02881201-Dumbbell-Around-Pullover_Chest.mp4' },
  { id: 'pullover_db', name: 'Dumbbell Pullover', muscleGroup: MuscleGroup.CHEST, secondaryMuscles: [MuscleGroup.LATS], equipment: 'Dumbbell', gifUrl: `${BASE_URL_02}/Dumbbell-Pullover.gif` },
  { id: 'feet_up_bench', name: 'Feet Up Bench Press', muscleGroup: MuscleGroup.CHEST, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/62701201-Barbell-Larsen-Press-(male)_Chest_.mp4' },

  // === BACK (UPPER/LATS/TRAPS) ===
  { id: 'pullup', name: 'Pull Up', muscleGroup: MuscleGroup.LATS, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.UPPER_BACK], equipment: 'Bodyweight', gifUrl: `${BASE_URL_02}/Pull-up.gif` },
  { id: 'pullup_wide', name: 'Wide Pull Up', muscleGroup: MuscleGroup.LATS, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.UPPER_BACK], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/14291201-Wide-Grip-Pull-Up_Back.mp4' },
  { id: 'chinup', name: 'Chin Up', muscleGroup: MuscleGroup.LATS, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.UPPER_BACK], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/13261201-Chin-Up_Back.mp4' },
  { id: 'dead_hang', name: 'Dead Hang', muscleGroup: MuscleGroup.LATS, equipment: 'Bodyweight' },
  { id: 'scap_pull', name: 'Scapular Pull Ups', muscleGroup: MuscleGroup.LATS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/06881201-Scapular-Pull-Up_Back_.mp4' },
  { id: 'ring_pullup', name: 'Ring Pull Up', muscleGroup: MuscleGroup.LATS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/55221201-Ring-Pull-Up_Back_.mp4' },
  { id: 'sternum_pullup', name: 'Sternum Pull Up', muscleGroup: MuscleGroup.LATS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04661201-Sternum-Pull-up-(Gironda)_Back_.mp4' },
  { id: 'lat_pd_wide', name: 'Lat Pulldown (Wide Grip)', muscleGroup: MuscleGroup.LATS, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.UPPER_BACK], equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/63921201-Cable-Lateral-Pulldown-with-Mag-Grip_Back_.mp4' },
  { id: 'lat_pd_close', name: 'Lat Pulldown (Close Grip)', muscleGroup: MuscleGroup.LATS, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Cable', gifUrl: `${BASE_URL_02}/Close-Grip-Lat-Pulldown.gif` },
  { id: 'lat_pd_rev', name: 'Lat Pulldown (Reverse Grip)', muscleGroup: MuscleGroup.LATS, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Cable', gifUrl: `${BASE_URL_02}/Reverse-Grip-Lat-Pulldown.gif` },
  { id: 'lat_pd_sa', name: 'Single Arm Lat Pulldown', muscleGroup: MuscleGroup.LATS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12041201-Cable-one-arm-lat-pulldown_back.mp4' },
  { id: 'straight_arm_pd', name: 'Straight Arm Pulldown', muscleGroup: MuscleGroup.LATS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02381201-Cable-Straight-Arm-Pulldown_Back.mp4' },
  { id: 'rope_straight_pd', name: 'Rope Straight Arm Pulldown', muscleGroup: MuscleGroup.LATS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02371201-Cable-Straight-Arm-Pulldown-(with-rope)_Back.mp4' },
  
  { id: 'row_bar', name: 'Barbell Row (Bent Over)', muscleGroup: MuscleGroup.UPPER_BACK, secondaryMuscles: [MuscleGroup.LATS, MuscleGroup.ARMS, MuscleGroup.LOWER_BACK], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00271201-Barbell-Bent-Over-Row_Back.mp4' },
  { id: 'row_pendlay', name: 'Pendlay Row', muscleGroup: MuscleGroup.UPPER_BACK, secondaryMuscles: [MuscleGroup.LATS, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/30171201-Barbell-Pendlay-Row_Back_.mp4' },
  { id: 'row_tbar', name: 'T-Bar Row', muscleGroup: MuscleGroup.UPPER_BACK, secondaryMuscles: [MuscleGroup.LATS, MuscleGroup.ARMS], equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/32001201-Lever-Bent-over-Row-with-V-bar-(plate-loaded)_Back.mp4' },
  { id: 'row_db', name: 'Dumbbell Row', muscleGroup: MuscleGroup.UPPER_BACK, secondaryMuscles: [MuscleGroup.LATS, MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02921201-Dumbbell-Bent-over-Row_Back.mp4' },
  { id: 'row_db_chest', name: 'Chest Supported Dumbbell Row', muscleGroup: MuscleGroup.UPPER_BACK, secondaryMuscles: [MuscleGroup.LATS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03271201-Dumbbell-Incline-Row_Back.mp4' },
  { id: 'row_meadows', name: 'Meadows Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Landmine' },
  { id: 'row_gorilla', name: 'Gorilla Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/72301201-Kettlebell-Gorilla-Row-(male)_Back_.mp4' },
  { id: 'row_renegade', name: 'Renegade Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/29811201-Dumbbell-Renegade-Row-(female)_Back_.mp4' },
  { id: 'row_inverted', name: 'Inverted Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04991201-Inverted-Row_Back.mp4' },
  { id: 'row_landmine', name: 'Landmine Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/40381201-Landmine-One-Arm-Bent-Over-Row_Back_.mp4' },
  { id: 'row_cable_seated', name: 'Seated Cable Row', muscleGroup: MuscleGroup.UPPER_BACK, secondaryMuscles: [MuscleGroup.LATS, MuscleGroup.ARMS], equipment: 'Cable', gifUrl: `${BASE_URL_02}/Seated-Cable-Row.gif` },
  { id: 'row_cable_sa', name: 'Single Arm Cable Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/75641201-Cable-Split-Stance-Single-Arm-Row-(male)_Back_.mp4' },
  { id: 'row_cable_high', name: 'High Cable Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02081201-Cable-Reverse-grip-Straight-Back-Seated-High-Row_Back.mp4' },
  { id: 'row_mach', name: 'Machine Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05881201-Lever-Neutral-Grip-Seated-Row-(plate-loaded)_Back-.mp4' },
  { id: 'row_iso_high', name: 'Iso-Lateral High Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/43781201-Lever-Reverse-Grip-High-Row-(plate-loaded)_Back_.mp4' },
  { id: 'row_iso_low', name: 'Iso-Lateral Low Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/42141201-Lever-Low-Row-(plate-loaded)_Back_.mp4' },
  { id: 'row_low_suspension', name: 'Suspension Low Row', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'TRX', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/10921201-Suspender-Row-(female)_Back_.mp4' },
  
  { id: 'face_pull', name: 'Face Pull', muscleGroup: MuscleGroup.UPPER_BACK, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.TRAPS], equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/77441201-Cable-Standing-Supinated-Face-Pull-(with-rope)_Sho.mp4' },
  { id: 'rear_fly_db', name: 'Reverse Fly (Dumbbell)', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.UPPER_BACK], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/24871201-Dumbbell-Rear-Delt-Fly-(female)_Shoulders.mp4' },
  { id: 'rear_fly_mach', name: 'Reverse Pec Deck', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.UPPER_BACK], equipment: 'Machine', gifUrl: `${BASE_URL_02}/Reverse-Machine-Fly.gif` },
  { id: 'band_pull_apart', name: 'Band Pull Apart', muscleGroup: MuscleGroup.UPPER_BACK, equipment: 'Band', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/45681201-Resistance-Band-Pull-Apart_Shoulders_.mp4' },
  { id: 'shrug_bb', name: 'Barbell Shrug', muscleGroup: MuscleGroup.TRAPS, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00951201-Barbell-Shrug_Back.mp4' },
  { id: 'shrug_db', name: 'Dumbbell Shrug', muscleGroup: MuscleGroup.TRAPS, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04061201-Dumbbell-Shrug_Back.mp4' },

  // === BACK (LOWER) ===
  { id: 'dl_conv', name: 'Deadlift (Conventional)', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.TRAPS, MuscleGroup.ARMS, MuscleGroup.LATS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00321201-Barbell-Deadlift_Hips-FIX.mp4' },
  { id: 'dl_sumo', name: 'Deadlift (Sumo)', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.TRAPS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01171201-Barbell-Sumo-Deadlift_Hips.mp4' },
  { id: 'dl_rom', name: 'Romanian Deadlift (Barbell)', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Barbell', gifUrl: `${BASE_URL_02}/Barbell-Romanian-Deadlift.gif` },
  { id: 'dl_rom_db', name: 'Romanian Deadlift (Dumbbell)', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03001201-Dumbbell-Deadlift_Hips.mp4' },
  { id: 'dl_sl', name: 'Straight Leg Deadlift', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01161201-Barbell-Straight-Leg-Deadlift_Thighs.mp4' },
  { id: 'dl_high_pull', name: 'Deadlift High Pull', muscleGroup: MuscleGroup.LOWER_BACK, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/15171201-Barbell-Clean-Pull_Weightlifts_.mp4' },
  { id: 'rack_pull', name: 'Rack Pull', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.TRAPS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00741201-Barbell-Rack-Pull_Hips_.mp4' },
  { id: 'hyperext', name: 'Back Extension (Hyperextension)', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/57821201-Weighted-Hyperextension-(female)_Hips_.mp4' },
  { id: 'hyperext_weighted', name: 'Weighted Back Extension', muscleGroup: MuscleGroup.LOWER_BACK, equipment: 'Plate', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/57821201-Weighted-Hyperextension-(female)_Hips_.mp4' },
  { id: 'hyperext_mach', name: 'Back Extension Machine', muscleGroup: MuscleGroup.LOWER_BACK, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05731201-Lever-Back-Extension_Waist.mp4' },
  { id: 'good_morning', name: 'Good Morning', muscleGroup: MuscleGroup.LOWER_BACK, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00441201-Barbell-Good-Morning_Thighs.mp4' },
  { id: 'superman', name: 'Superman', muscleGroup: MuscleGroup.LOWER_BACK, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/68861201-Superman-Hold-(male)_Hips_.mp4' },

  // === SHOULDERS ===
  { id: 'ohp_bar', name: 'Overhead Press (Barbell)', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.CORE, MuscleGroup.UPPER_BACK], equipment: 'Barbell', gifUrl: `${BASE_URL_02}/Barbell-Shoulder-Press.gif` },
  { id: 'ohp_db_seat', name: 'Seated Overhead Press (Dumbbell)', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: `${BASE_URL_02}/Dumbbell-Shoulder-Press.gif` },
  { id: 'ohp_mach', name: 'Machine Shoulder Press', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/14541201-Lever-Seated-Shoulder-Press_Shoulders.mp4' },
  { id: 'push_press', name: 'Push Press', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12001201-Push-Press_Shoulders.mp4' },
  { id: 'kb_press', name: 'Kettlebell Shoulder Press', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/99571201-Kettlebell-Single-Arm-Shoulder-Press-(male)_Should.mp4' },
  { id: 'arnold_press', name: 'Arnold Press', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02871201-Dumbbell-Arnold-Press-II_Shoulders.mp4' },
  { id: 'lat_raise_db', name: 'Lateral Raise (Dumbbell)', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Dumbbell', gifUrl: `${BASE_URL_02}/Dumbbell-Lateral-Raise.gif` },
  { id: 'lat_raise_cable', name: 'Cable Lateral Raise', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01781201-Cable-Lateral-Raise_shoulder.mp4' },
  { id: 'front_raise_db', name: 'Front Raise (Dumbbell)', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03101201-Dumbbell-Front-Raise_Shoulders.mp4' },
  { id: 'front_raise_plate', name: 'Front Plate Raise', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Plate', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08341201-Weighted-Front-Raise_Shoulders.mp4' },
  { id: 'upright_row_bb', name: 'Upright Row (Barbell)', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.TRAPS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01211201-Barbell-Upright-Row_Shoulders.mp4' },
  { id: 'upright_row_cable', name: 'Upright Row (Cable)', muscleGroup: MuscleGroup.SHOULDERS, secondaryMuscles: [MuscleGroup.TRAPS], equipment: 'Cable', gifUrl: `${BASE_URL_02}/Cable-Upright-Row.gif` },
  { id: 'cuban_press', name: 'Cuban Press', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Dumbbell', gifUrl: `${BASE_URL_02}/Cuban-Press.gif` },
  { id: 'halo_kb', name: 'Kettlebell Halo', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/29391201-Kettlebell-Around-Head-Rotation_Back.mp4' },
  { id: 'around_world_kb', name: 'Kettlebell Around the World', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/45341201-Kettlebell-Standing-Slingshots-(female)_Shoulders_.mp4' },
  { id: 'shoulder_taps', name: 'Shoulder Taps', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/06991201-Shoulder-Tap-Push-up_Plyometrics.mp4' },
  { id: 'chest_supp_y_raise', name: 'Chest Supported Y Raise', muscleGroup: MuscleGroup.SHOULDERS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/35411201-Dumbbell-Incline-Y-Raise_Shoulders_.mp4' },

  // === ARMS (BICEPS) ===
  { id: 'curl_bar', name: 'Barbell Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00311201-Barbell-Curl_Upper-Arms.mp4' },
  { id: 'curl_db', name: 'Dumbbell Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: `${BASE_URL_02}/Dumbbell-Curl.gif` },
  { id: 'curl_hammer', name: 'Hammer Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03121201-Dumbbell-Hammer-Curl-(version-2)_Upper-Arms.mp4' },
  { id: 'curl_hammer_cross', name: 'Cross Body Hammer Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/16571201-Dumbbell-Cross-Body-Hammer-Curl-(Version-2)_Upper-Arms-FIX.mp4' },
  { id: 'curl_ez', name: 'EZ Bar Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04471201-EZ-Barbell-Curl_Upper-Arms.mp4' },
  { id: 'bicep_21s', name: '21s Bicep Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00311201-Barbell-Curl_Upper-Arms.mp4' },
  { id: 'curl_preacher_mach', name: 'Preacher Curl (Machine)', muscleGroup: MuscleGroup.ARMS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05921201-Lever-Preacher-Curl_Upper-Arms.mp4' },
  { id: 'curl_preacher_bar', name: 'Preacher Curl (Barbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: `${BASE_URL_02}/Z-Bar-Preacher-Curl.gif` },
  { id: 'curl_preacher_db', name: 'Preacher Curl (Dumbbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04021201-Dumbbell-Seated-Preacher-Curl_Upper-Arms.mp4' },
  { id: 'curl_conc', name: 'Concentration Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02971201-Dumbbell-Concentration-Curl_Upper-Arms.mp4' },
  { id: 'curl_incline', name: 'Incline Dumbbell Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03151201-Dumbbell-Incline-Biceps-Curl_Upper-Arms.mp4' },
  { id: 'curl_incline_seated', name: 'Seated Incline Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03151201-Dumbbell-Incline-Biceps-Curl_Upper-Arms.mp4' },
  { id: 'curl_cable', name: 'Cable Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/48381201-Cable-Unilateral-Bicep-Curl_Upper-Arms_.mp4' },
  { id: 'curl_cable_rope', name: 'Rope Cable Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01651201-Cable-Hammer-Curl-(with-rope)-(male)_Forearms_.mp4' },
  { id: 'curl_spider', name: 'Spider Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03741201-Dumbbell-Prone-Incline-Curl_Upper-Arms.mp4' },
  { id: 'curl_reverse', name: 'Reverse Curl (Barbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00801201-Barbell-Reverse-Curl_Forearm.mp4' },
  { id: 'curl_reverse_db', name: 'Reverse Curl (Dumbbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03821201-Dumbbell-Revers-grip-Biceps-Curl_Forearms.mp4' },
  { id: 'curl_drag', name: 'Drag Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00381201-Barbell-Drag-Curl_Upper-Arms.mp4' },
  { id: 'curl_zottman', name: 'Zottman Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04391201-Dumbbell-Zottman-Curl_Upper-Arms-FIX.mp4' },
  { id: 'curl_waiter', name: 'Waiter Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/52011201-Dumbbell-Waiter-Biceps-Curl_Upper-Arms_.mp4' },
  { id: 'curl_pinwheel', name: 'Pinwheel Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell' },
  { id: 'curl_plate', name: 'Plate Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Plate', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/66981201-Weighted-Plate-Standing-Biceps-Curl-(male)_Forearm.mp4' },
  { id: 'curl_kb', name: 'Kettlebell Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/69331201-Kettlebell-Biceps-Curl-(female)_Upper-Arms_.mp4' },
  { id: 'curl_behind_back', name: 'Behind the Back Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Cable' },

  // === ARMS (TRICEPS) ===
  { id: 'tri_push_rope', name: 'Tricep Pushdown (Rope)', muscleGroup: MuscleGroup.ARMS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/24381201-Cable-Pushdown-(with-rope-attachment)-(female)_Upper-Arms.mp4' },
  { id: 'tri_push_bar', name: 'Tricep Pushdown (Bar)', muscleGroup: MuscleGroup.ARMS, equipment: 'Cable', gifUrl: `${BASE_URL_02}/Triceps-Pushdown.gif` },
  { id: 'tri_push_sa', name: 'Single Arm Tricep Pushdown', muscleGroup: MuscleGroup.ARMS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/50331201-Cable-Single-Arm-Triceps-Pushdown-(rope-attachment.mp4' },
  { id: 'skullcrusher', name: 'Skullcrusher (Barbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00601201-Barbell-Lying-Triceps-Extension-Skull-Crusher_Upper-Arms.mp4' },
  { id: 'skullcrusher_db', name: 'Skullcrusher (Dumbbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/22511201-Dumbbell-Lying-Triceps-Extension-(female)_Upper-Arms_.mp4' },
  { id: 'tri_ext_oh_db', name: 'Overhead Tricep Extension (Dumbbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04301201-Dumbbell-Standing-Triceps-Extension_Upper-Arms.mp4' },
  { id: 'tri_ext_oh_cable', name: 'Overhead Tricep Extension (Cable)', muscleGroup: MuscleGroup.ARMS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01941201-Cable-Overhead-Triceps-Extension-(rope-attachment)_Upper-Arms-FIX_.mp4' },
  { id: 'tri_ext_sa_oh', name: 'Single Arm Overhead Extension', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03621201-Dumbbell-One-Arm-Triceps-Extension-(on-bench)_Upper-Arms.mp4' },
  { id: 'dips_bench', name: 'Bench Dips', muscleGroup: MuscleGroup.ARMS, secondaryMuscles: [MuscleGroup.SHOULDERS], equipment: 'Bodyweight', gifUrl: `${BASE_URL_02}/Bench-Dips.gif` },
  { id: 'dips_tri', name: 'Dips (Tricep Focus)', muscleGroup: MuscleGroup.ARMS, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.CHEST], equipment: 'Bodyweight', gifUrl: `${BASE_URL_02}/Triceps-Dips.gif` },
  { id: 'close_grip_bp', name: 'Close Grip Bench Press', muscleGroup: MuscleGroup.ARMS, secondaryMuscles: [MuscleGroup.CHEST, MuscleGroup.SHOULDERS], equipment: 'Barbell', gifUrl: `${BASE_URL_02}/Close-Grip-Bench-Press.gif` },
  { id: 'jm_press', name: 'JM Press', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00521201-Barbell-JM-Bench-Press_Upper-Arms-FIX_.mp4' },
  { id: 'tri_kickback', name: 'Tricep Kickback', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/03331201-Dumbbell-Kickback_Upper-Arms.mp4' },
  { id: 'tri_press_seated', name: 'Seated Triceps Press', muscleGroup: MuscleGroup.ARMS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/18711201-Lever-Triceps-Dip-(plate-loaded)_Upper-Arms-FIX_.mp4' },
  { id: 'floor_tri_dip', name: 'Floor Triceps Dip', muscleGroup: MuscleGroup.ARMS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08151201-Triceps-Dips-Floor_Upper-Arms.mp4' },
  { id: 'tri_wide_elbow', name: 'Wide-Elbow Triceps Press (Dumbbell)', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04361201-Dumbbell-Tate-Press_Triceps.mp4' },

  // === ARMS (FOREARMS) ===
  { id: 'wrist_curl', name: 'Wrist Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/26331201-Dumbbell-Seated-Palms-Up-Wrist-Curl-(female)_Forea.mp4' },
  { id: 'wrist_ext', name: 'Wrist Extension', muscleGroup: MuscleGroup.ARMS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00791201-Barbell-Revers-Wrist-Curl-II_Forearms.mp4' },
  { id: 'wrist_roller', name: 'Wrist Roller', muscleGroup: MuscleGroup.ARMS, equipment: 'Other', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08591201-Wrist-Roller_Forearms_.mp4' },
  { id: 'wrist_curl_behind', name: 'Behind the Back Wrist Curl', muscleGroup: MuscleGroup.ARMS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/63651201-EZ-Barbell-Standing-Back-Wrist-Curl_Forearms_.mp4' },

  // === LEGS (QUADS/HAMSTRINGS/GLUTES/CALVES) ===
  { id: 'sq_bar_high', name: 'Squat (High Bar)', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE, MuscleGroup.LOWER_BACK], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00431201-Barbell-Full-Squat_Thighs.mp4' },
  { id: 'sq_front', name: 'Front Squat', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE, MuscleGroup.UPPER_BACK], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00421201-Barbell-Front-Squat_Hips.mp4' },
  { id: 'sq_goblet', name: 'Goblet Squat', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/22811201-Dumbbell-Goblet-Squat-(female)_Thighs.mp4' },
  { id: 'sq_goblet_kb', name: 'Kettlebell Goblet Squat', muscleGroup: MuscleGroup.LEGS, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/23561201-Kettlebell-Goblet-Squat-(female)_Thighs_.mp4' },
  { id: 'sq_hack', name: 'Hack Squat', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/07431201-Sled-Hack-Squat_Hips.mp4' },
  { id: 'sq_zercher', name: 'Zercher Squat', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/15451201-Barbell-full-Zercher-Squat_Thighs.mp4' },
  { id: 'sq_box', name: 'Box Squat', muscleGroup: MuscleGroup.LEGS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/49621201-Barbell-Box-Squat_Hips_.mp4' },
  { id: 'sq_belt', name: 'Belt Squat', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/29501201-Lever-Belt-Squat_Thighs_.mp4' },
  { id: 'sq_sissy', name: 'Sissy Squat', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08511201-Weighted-Sissy-Squat_Thighs.mp4' },
  { id: 'sq_pause', name: 'Pause Squat', muscleGroup: MuscleGroup.LEGS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/50161201-Barbell-Pause-Full-Squat_Thighs_.mp4' },
  { id: 'pistol_sq', name: 'Pistol Squat', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/17591201-Single-Leg-Squat-(pistol)-(male)_Thighs-FIX2_.mp4' },
  { id: 'pistol_sq_assist', name: 'Assisted Pistol Squats', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/23751201-Single-Leg-Squat-with-Support-(female)_Thighs_.mp4' },
  { id: 'leg_press', name: 'Leg Press', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/07391201-Sled-45-Leg-Press_Hips.mp4' },
  { id: 'leg_press_single', name: 'Single Leg Press', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08831201-Lever-Horizontal-One-leg-Press_Hips.mp4' },
  { id: 'lunge_walk', name: 'Walking Lunge', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE], gifUrl: `${BASE_URL_02}/Dumbbell-Lunge.gif` },
  { id: 'lunge_rev', name: 'Reverse Lunge', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/63881201-Bodyweight-Reverse-Lunge-(female)_Thighs_.mp4' },
  { id: 'lunge_curtsy', name: 'Curtsy Lunge', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08811201-Dumbbell-Curtsey-lunge-(female)_Thighs_.mp4' },
  { id: 'lunge_lateral', name: 'Lateral Lunge', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/29721201-Side-Lunge_Thighs.mp4' },
  { id: 'lunge_oh_db', name: 'Overhead Dumbbell Lunge', muscleGroup: MuscleGroup.LEGS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/50761201-Dumbbell-Overhead-Lunge_Thighs_.mp4' },
  { id: 'bulg_split_sq', name: 'Bulgarian Split Squat', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.CORE], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/22901201-Dumbbell-Bulgarian-Split-Squat-(female)_Thighs.mp4' },
  { id: 'step_up', name: 'Step Up', muscleGroup: MuscleGroup.LEGS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/58261201-Dumbbell-Step-up-(VERSION-2)-(male)_Thighs_.mp4' },
  { id: 'wall_sit', name: 'Wall Sit', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/66961201-Sit-(wall)-(female)_Thighs_.mp4' },
  
  { id: 'hip_thrust', name: 'Hip Thrust (Barbell)', muscleGroup: MuscleGroup.LEGS, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/10601201-Barbell-Hip-Thrust_Hips-FIX_.mp4' },
  { id: 'hip_thrust_sl', name: 'Single Leg Hip Thrust', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/20711201-Single-Leg%20_Hip-Thrusts_Hips_.mp4' },
  { id: 'glute_bridge', name: 'Glute Bridge', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/101801201-Hamstring-Bridge-(VERSION-2)-(female)_Hips_.mp4' },
  { id: 'glute_bridge_sl', name: 'Single Leg Glute Bridge', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/60001201-Single-Leg-Bridge-with-Outstretched-Leg-(left)-(ma.mp4' },
  { id: 'glute_kickback', name: 'Glute Kickback', muscleGroup: MuscleGroup.LEGS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/14741201-Bent-Leg-Kickback-(kneeling)_Hips.mp4' },
  { id: 'glute_kickback_stand', name: 'Standing Cable Kickback', muscleGroup: MuscleGroup.LEGS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/60401201-Cable-Donkey-Kickback-(male)_Hips_.mp4' },
  { id: 'clamshell', name: 'Clamshell', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/98491201-Side-Plank-Clamshell-(male)_Hips_.mp4' },
  { id: 'fire_hydrant', name: 'Fire Hydrants', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/14751201-Bent-Leg-Side-Kick-(kneeling)-(female)_Hips-FIX_.mp4' },
  { id: 'frog_pump', name: 'Frog Pumps', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/61601201-Dumbbell-Frog-Hip-Thrust-(male)_Hips_.mp4' },
  { id: 'abductor', name: 'Hip Abductor', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05971201-Lever-Seated-Hip-Abduction_Hips.mp4' },
  { id: 'adductor', name: 'Hip Adductor', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05981201-Lever-Seated-Hip-Adduction_Thighs.mp4' },
  { id: 'cable_pull_through', name: 'Cable Pull Through', muscleGroup: MuscleGroup.LEGS, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12061201-Cable-pull-through_hips.mp4' },
  { id: 'lateral_band_walk', name: 'Lateral Band Walk', muscleGroup: MuscleGroup.LEGS, equipment: 'Band', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/24601201-Resistance-Band-Lateral-Walk-(female)_Hips_.mp4' },
  
  { id: 'leg_ext', name: 'Leg Extension', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05851201-Lever-Leg-Extension_Thighs.mp4' },
  { id: 'leg_ext_sl', name: 'Single Leg Extension', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/71081201-Lever-Seated-Leg-Extension-(VERSION-2)_Thighs_.mp4' },
  { id: 'leg_curl_seat', name: 'Seated Leg Curl', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05991201-Lever-Seated-Leg-Curl_Thighs.mp4' },
  { id: 'leg_curl_lying', name: 'Lying Leg Curl', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05861201-Lever-Lying-Leg-Curl_Thighs.mp4' },
  { id: 'leg_curl_stand', name: 'Standing Leg Curl', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/51811201-Lever-Standing-Single-Leg-Curl-(plate-loaded)_Thig.mp4' },
  { id: 'nordic_curl', name: 'Nordic Curls', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/77461201-Nordic-Hamstring-Curl-(male)_Thighs_.mp4' },
  { id: 'ghr', name: 'Glute Ham Raise', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/57771201-Glute-Ham-Raise-(VERSION-2)-(female)_Thighs_.mp4' },
  { id: 'reverse_hyper', name: 'Reverse Hyperextension', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05931201-Lever-Reverse-Hyperextension-(plate-loaded)_Hips.mp4' },
  { id: 'sq_landmine', name: 'Landmine Squat & Press', muscleGroup: MuscleGroup.LEGS, secondaryMuscles: [MuscleGroup.SHOULDERS], equipment: 'Landmine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/29761201-Landmine-Squat-and-Press_.mp4' },

  { id: 'calf_raise_stand', name: 'Standing Calf Raise', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: `${BASE_URL_02}/Standing-Calf-Raise.gif` },
  { id: 'calf_raise_seat', name: 'Seated Calf Raise', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05941201-Lever-Seated-Calf-Raise-(plate-loaded).mp4' },
  { id: 'calf_raise_legpress', name: 'Leg Press Calf Raise', muscleGroup: MuscleGroup.LEGS, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/07381201-Sled-45-Calf-Press_Calves.mp4' },
  { id: 'calf_raise_sl', name: 'Single Leg Standing Calf Raise', muscleGroup: MuscleGroup.LEGS, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/50521201-Single-Leg-Calf-Raise-Off-Step_Calves_.mp4' },
  { id: 'calf_raise_sl_db', name: 'Single Leg Calf Raise (Dumbbell)', muscleGroup: MuscleGroup.LEGS, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/39731201-Dumbbell-Single-Leg-Calf-Raise-(female)-(VERSION-2)_Calves.mp4' },

  // === CORE ===
  { id: 'crunch', name: 'Crunch', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/02741201-Crunch-Floor-m_waist.mp4' },
  { id: 'crunch_cable', name: 'Cable Crunch', muscleGroup: MuscleGroup.CORE, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01751201-Cable-Kneeling-Crunch_Waist.mp4' },
  { id: 'crunch_mach', name: 'Machine Crunch', muscleGroup: MuscleGroup.CORE, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05951201-Lever-Seated-Crunch-(chest-pad).mp4' },
  { id: 'crunch_weighted', name: 'Weighted Crunch', muscleGroup: MuscleGroup.CORE, equipment: 'Plate', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/66031201-Weighted-Plate-Lying-Crunch-(male)_Waist_.mp4' },
  { id: 'situp', name: 'Sit Up', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00011201-3-4-Sit-up_Waist.mp4' },
  { id: 'situp_weighted', name: 'Weighted Sit Up', muscleGroup: MuscleGroup.CORE, equipment: 'Plate', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/47561201-Dumbbell-Sit-up_Waist_.mp4' },
  { id: 'leg_raise_hanging', name: 'Hanging Leg Raise', muscleGroup: MuscleGroup.CORE, secondaryMuscles: [MuscleGroup.ARMS], equipment: 'Bar', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04741201-Hanging-Straight-Leg-Hip-Raise_Waist.mp4' },
  { id: 'knee_raise_hanging', name: 'Hanging Knee Raise', muscleGroup: MuscleGroup.CORE, equipment: 'Bar', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/98191201-Hanging-Knee-Raise-(male)_Waist_.mp4' },
  { id: 'leg_raise_lying', name: 'Lying Leg Raise', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/11631201-Lying-Leg-Raise_Waist.mp4' },
  { id: 'knee_raise_lying', name: 'Lying Knee Raise', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/81941201-Lying-Knee-Raise-(male)_Waist_.mp4' },
  { id: 'leg_raise_parallel', name: 'Leg Raise (Parallel Bars)', muscleGroup: MuscleGroup.CORE, equipment: 'Bars', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/29631201-Captains-Chair-Straight-Leg-Raise_Waist-FIX_.mp4' },
  { id: 'knee_raise_parallel', name: 'Knee Raise (Parallel Bars)', muscleGroup: MuscleGroup.CORE, equipment: 'Bars', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/21261201-Captains-chair-leg-raise_Hips.mp4' },
  { id: 'toes_to_bar', name: 'Toes to Bar', muscleGroup: MuscleGroup.CORE, equipment: 'Bar' },
  { id: 'plank', name: 'Plank', muscleGroup: MuscleGroup.CORE, secondaryMuscles: [MuscleGroup.SHOULDERS], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04631201-Front-Plank-m_waist.mp4' },
  { id: 'plank_side', name: 'Side Plank', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/07151201-Side-Plank-m_Waist.mp4' },
  { id: 'plank_reverse', name: 'Reverse Plank', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08671201-Reverse-plank_Back.mp4' },
  { id: 'plank_pushup', name: 'Plank Push Up', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/29781201-Elbow-Up-and-Down-Dynamic-Plank.mp4' },
  { id: 'russ_twist', name: 'Russian Twist', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: `${BASE_URL_02}/Russian-Twist.gif` },
  { id: 'russ_twist_weighted', name: 'Weighted Russian Twist', muscleGroup: MuscleGroup.CORE, equipment: 'Plate', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/23711201-Weighted-Russian-Twist_Waist.mp4' },
  { id: 'bicycle_crunch', name: 'Bicycle Crunch', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01471201-Bycicle-Twisting-Crunch_Waist.mp4' },
  { id: 'bicycle_crunch_raised', name: 'Bicycle Crunch (Raised Legs)', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight' },
  { id: 'flutter_kicks', name: 'Flutter Kicks', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12441201-Flutter-Kicks-(version-3)_Hips.mp4' },
  { id: 'dead_bug', name: 'Dead Bug', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/78391201-Dead-Bug-(VERSION-3)-(female)_Waist_.mp4' },
  { id: 'hollow_rock', name: 'Hollow Rock', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/56491201-Hollow-Rock-(male)_Waist_.mp4' },
  { id: 'v_up', name: 'V-Up', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08251201-V-up_Waist.mp4' },
  { id: 'ab_wheel', name: 'Ab Wheel Rollout', muscleGroup: MuscleGroup.CORE, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.LATS], equipment: 'Wheel', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08571201-Wheel-Rollout_Waist.mp4' },
  { id: 'ab_scissors', name: 'Ab Scissors', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/62141201-Lying-Scissors-Cross-(male)_Hips_.mp4' },
  { id: 'dragon_flag', name: 'Dragon Flag', muscleGroup: MuscleGroup.CORE, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/40581201-Leg-Raise-Dragon-Flag_Waist_.mp4' },
  { id: 'pallof_press', name: 'Cable Pallof Press', muscleGroup: MuscleGroup.CORE, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12021201-Cable-horizontal-Pallof-Press_waist.mp4' },
  { id: 'woodchopper_down_up', name: 'Cable Twist (Down to Up)', muscleGroup: MuscleGroup.CORE, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/12071201-Cable-twist-(down-up)_waist.mp4' },
  { id: 'woodchopper_up_down', name: 'Cable Twist (Up to Down)', muscleGroup: MuscleGroup.CORE, equipment: 'Cable', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/08621201-Cable-twist-(up-down)_Waist.mp4' },
  { id: 'landmine_180', name: 'Landmine 180', muscleGroup: MuscleGroup.CORE, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05621201-Landmine-180_waist.mp4' },
  { id: 'side_bend_db', name: 'Dumbbell Side Bend', muscleGroup: MuscleGroup.CORE, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04071201-Dumbbell-Side-Bend_Waist.mp4' },
  { id: 'l_sit', name: 'L-Sit Hold', muscleGroup: MuscleGroup.CORE, equipment: 'Bars', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/14021201-L-sit_Waist.mp4' },
  { id: 'front_lever', name: 'Front Lever Hold', muscleGroup: MuscleGroup.CORE, equipment: 'Bar', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/72511201-Hanging-Front-Lever-Raise-(male)_Waist_.mp4' },

  // === CARDIO ===
  { id: 'run_treadmill', name: 'Treadmill Run', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/21971201-Run-on-Treadmill-(female)_Cardio.mp4' },
  { id: 'run_outdoor', name: 'Running (Outdoor)', muscleGroup: MuscleGroup.CARDIO, equipment: 'Bodyweight' },
  { id: 'walk', name: 'Walking', muscleGroup: MuscleGroup.CARDIO, equipment: 'Bodyweight' },
  { id: 'sprint', name: 'Sprints', muscleGroup: MuscleGroup.CARDIO, equipment: 'Bodyweight' },
  { id: 'cycle', name: 'Cycling (Stationary)', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Machine', gifUrl: `${BASE_URL_02}/Air-Bike.gif` },
  { id: 'air_bike', name: 'Air Bike', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00031201-air-bike-m_waist.mp4' },
  { id: 'elliptical', name: 'Elliptical', muscleGroup: MuscleGroup.CARDIO, equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/21921201-Elliptical-Machine-Walk_Cardio.mp4' },
  { id: 'rower', name: 'Rowing Machine', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.UPPER_BACK, MuscleGroup.LEGS, MuscleGroup.ARMS], equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/22701201-Rowing-Straight-Back-(with-rowing-machine)-(female)_Cardio.mp4' },
  { id: 'stair_climber', name: 'Stair Climber', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Machine', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/23111201-Walking-on-Stepmill_Cardio.mp4' },
  { id: 'jump_rope', name: 'Jump Rope', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Rope', gifUrl: `${BASE_URL_02}/Jump-Rope.gif` },
  { id: 'burpee', name: 'Burpee', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.CHEST, MuscleGroup.SHOULDERS, MuscleGroup.CORE], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/11601201-Burpee_Cardio.mp4' },
  { id: 'burpee_bar', name: 'Burpee Over Bar', muscleGroup: MuscleGroup.CARDIO, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/101811201-Burpee-Over-the-Bar-(male)_Plyometrics_.mp4' },
  { id: 'mountain_climber', name: 'Mountain Climber', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.CORE, MuscleGroup.SHOULDERS], equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/75311201-Plank-Alternate-Knee-Tuck-(female)_Waist_.mp4' },
  { id: 'jumping_jack', name: 'Jumping Jack', muscleGroup: MuscleGroup.CARDIO, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/30941201-Jumping-Jack-(male)_Cardio.mp4' },
  { id: 'high_knees', name: 'High Knees', muscleGroup: MuscleGroup.CARDIO, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/30911201-High-Knee-Skips-(male)_Cardio-FIX_.mp4' },
  { id: 'box_jump', name: 'Box Jump', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.LEGS], equipment: 'Box', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/71591201-Jump-Box-(female)_Plyometrics_.mp4' },
  { id: 'battle_ropes', name: 'Battle Ropes', muscleGroup: MuscleGroup.CARDIO, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.ARMS, MuscleGroup.CORE], equipment: 'Rope', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/01281201-Battling-Ropes.mp4' },
  { id: 'boxing', name: 'Boxing', muscleGroup: MuscleGroup.CARDIO, equipment: 'Other' },
  { id: 'swimming', name: 'Swimming', muscleGroup: MuscleGroup.CARDIO, equipment: 'Bodyweight' },
  { id: 'hiking', name: 'Hiking', muscleGroup: MuscleGroup.CARDIO, equipment: 'Bodyweight' },
  { id: 'skiing', name: 'Skiing', muscleGroup: MuscleGroup.CARDIO, equipment: 'Other' },
  { id: 'skating', name: 'Skating', muscleGroup: MuscleGroup.CARDIO, equipment: 'Other' },

  // === OLYMPIC / EXPLOSIVE / OTHER ===
  { id: 'clean', name: 'Clean', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.UPPER_BACK, MuscleGroup.SHOULDERS], equipment: 'Barbell', gifUrl: `${BASE_URL_02}/Power-Clean.gif` },
  { id: 'clean_jerk', name: 'Clean & Jerk', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.UPPER_BACK, MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: `${BASE_URL_02}/Clean-and-Jerk.gif` },
  { id: 'clean_press', name: 'Clean & Press', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.SHOULDERS, MuscleGroup.LEGS, MuscleGroup.TRAPS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/00281201-Barbell-Clean-and-Press_Shoulders.mp4' },
  { id: 'clean_hang', name: 'Hang Clean', muscleGroup: MuscleGroup.OTHER, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/15201201-Barbell-Hang-Clean_Weightlifts-FIX_.mp4' },
  { id: 'clean_power', name: 'Power Clean', muscleGroup: MuscleGroup.OTHER, equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/06481201-Power-Clean_Thighs.mp4' },
  { id: 'snatch', name: 'Snatch', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.UPPER_BACK, MuscleGroup.SHOULDERS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/15331201-Barbell-Snatch_Weightlifts_.mp4' },
  { id: 'snatch_db', name: 'Dumbbell Snatch', muscleGroup: MuscleGroup.OTHER, equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/38881201-Dumbbell-One-Arm-Snatch_Weightlifting_.mp4' },
  { id: 'snatch_kb', name: 'Kettlebell Snatch', muscleGroup: MuscleGroup.OTHER, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05421201-Kettlebell-One-Arm-Snatch_Shoulders_.mp4' },
  { id: 'thruster', name: 'Thruster', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.SHOULDERS, MuscleGroup.ARMS], equipment: 'Barbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/33051201-Barbell-Thruster_Weightlifting_.mp4' },
  { id: 'kb_swing', name: 'Kettlebell Swing', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.LOWER_BACK, MuscleGroup.CORE], equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05491201-Kettlebell-Swing_Hips-FIX_.mp4' },
  { id: 'kb_getup', name: 'Turkish Get Up', muscleGroup: MuscleGroup.OTHER, equipment: 'Kettlebell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/05511201-Kettlebell-Turkish-Get-Up-(Squat-style)_Thighs.mp4' },
  { id: 'farmer_walk', name: 'Farmers Walk', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.ARMS, MuscleGroup.CORE, MuscleGroup.LEGS, MuscleGroup.TRAPS], equipment: 'Dumbbell', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/21331201-Farmers-walk_Cardio.mp4' },
  { id: 'sled_push', name: 'Sled Push', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.SHOULDERS], equipment: 'Sled', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/25241201-Power-Sled-Push-(female)_Thighs.mp4' },
  { id: 'ball_slam', name: 'Ball Slams', muscleGroup: MuscleGroup.OTHER, equipment: 'Ball', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/75351201-Medicine-Ball-Slam-(VERSION-2)-(male)_Waist_.mp4' },
  { id: 'muscle_up', name: 'Muscle Up', muscleGroup: MuscleGroup.OTHER, equipment: 'Bar', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/51941201-Bodyweight-Muscle-Up-(VERSION-2)_Back_.mp4' },
  { id: 'handstand_pushup', name: 'Handstand Push Up', muscleGroup: MuscleGroup.OTHER, equipment: 'Bodyweight', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/04711201-Handstand-Push-Up_Shoulders_.mp4' },
  { id: 'wall_ball', name: 'Wall Ball', muscleGroup: MuscleGroup.OTHER, secondaryMuscles: [MuscleGroup.LEGS, MuscleGroup.SHOULDERS], equipment: 'Ball', gifUrl: 'https://d2l9nsnmtah87f.cloudfront.net/exercise-assets/51611201-Medicine-Ball-Throw-Squat-with-Wall_Shoulders_.mp4' },
  { id: 'warm_up', name: 'Warm Up', muscleGroup: MuscleGroup.OTHER, equipment: 'Bodyweight' },
  { id: 'yoga', name: 'Yoga (Full Body)', muscleGroup: MuscleGroup.OTHER, equipment: 'Bodyweight' },
  { id: 'pilates', name: 'Pilates (Full Body)', muscleGroup: MuscleGroup.OTHER, equipment: 'Bodyweight' }
];
