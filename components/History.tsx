
import React, { useMemo, useState } from 'react';
import { WorkoutSession, MuscleGroup } from '../types';
import { Dumbbell, Trash, Trophy, Zap, Clock, TrendingUp, Activity, Battery, BatteryCharging, BatteryWarning, Sparkles, Sword, Edit2 } from 'lucide-react';
import { deleteWorkout, getExercises, getNutritionLogs, getLocalDateKey } from '../services/storage';
import ConfirmationModal from './ConfirmationModal';
import WorkoutDetailModal from './WorkoutDetailModal';

interface HistoryProps {
  workouts: WorkoutSession[];
  onRefresh: () => void;
  onEditWorkout?: (workout: WorkoutSession) => void;
}

// Memoized History Card to prevent re-renders of the entire list
const HistoryCard = React.memo(({ workout, allExercises, nutritionLogs, onDeleteRequest, onEditRequest, onSelect }: any) => {
    
    const formatDate = (ts: number) => {
        return new Date(ts).toLocaleDateString(undefined, {
          weekday: 'long',
          month: 'long',
          day: 'numeric'
        });
    };

    const getEnergyIcon = (level?: string) => {
        switch(level) {
            case 'high': return <BatteryCharging className="w-3 h-3 text-purple-500" />;
            case 'normal': return <Battery className="w-3 h-3 text-blue-500" />;
            case 'low': return <BatteryWarning className="w-3 h-3 text-red-500" />;
            default: return null;
        }
    };

    const getMusclesWorked = (workout: WorkoutSession) => {
        const muscles = new Set<string>();
        workout.exercises?.forEach(wEx => {
          const exDef = allExercises.find((e: any) => e.id === wEx.exerciseId);
          if (exDef) {
              muscles.add(exDef.muscleGroup);
              if (exDef.secondaryMuscles) {
                  exDef.secondaryMuscles.forEach((m: string) => muscles.add(m));
              }
          }
        });
        return Array.from(muscles);
    };

    const muscles = getMusclesWorked(workout);
    const bestSet = workout.exercises?.reduce((max, ex) => {
        const localMax = ex.sets?.reduce((m, s) => Math.max(m, parseFloat(s.weight as string) || 0), 0) || 0;
        return Math.max(max, localMax);
    }, 0) || 0;

    const dateKey = getLocalDateKey(new Date(workout.startTime));
    const dayLog = nutritionLogs.find((l: any) => l.dateKey === dateKey);
    const protein = dayLog ? dayLog.entries?.reduce((acc: number, curr: any) => acc + curr.protein, 0) || 0 : 0;

    if (workout.isSideQuest) {
        return (
            <div className="bg-gradient-to-r from-zinc-900 to-zinc-950 rounded-2xl p-6 border border-purple-900/30 shadow-lg relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-600/5 rounded-bl-3xl -mr-4 -mt-4 pointer-events-none"></div>
                <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-purple-900/30 border border-purple-500/20 flex items-center justify-center text-purple-400">
                                <Sword className="w-6 h-6" />
                            </div>
                            <div>
                            <div className="text-xs font-bold text-purple-500 uppercase tracking-wide">Side Quest Complete</div>
                            <div className="font-bold text-white text-xl">{workout.name.replace('Quest: ', '')}</div>
                            </div>
                    </div>
                    <button onClick={() => onDeleteRequest(workout.id)} className="text-zinc-600 hover:text-red-500 transition-colors">
                        <Trash className="w-5 h-5" />
                    </button>
                </div>
                <div className="mt-4 flex items-center gap-6 pl-1">
                        <div className="text-sm font-bold text-zinc-500">
                            Total Reps: <span className="text-white ml-1">{workout.volume}</span>
                        </div>
                        <div className="text-sm font-bold text-zinc-500">
                            Sets: <span className="text-white ml-1">{workout.exercises?.[0]?.sets?.[0]?.reps || 1}</span>
                        </div>
                </div>
            </div>
        );
    }

    return (
        <div 
        className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800 shadow-lg relative overflow-hidden group transition-all hover:border-zinc-700 cursor-pointer active:scale-[0.98]"
        onClick={() => onSelect(workout)}
        >
        {/* Decoration */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-bl-3xl -mr-4 -mt-4 pointer-events-none"></div>
        
        {/* Header */}
        <div className="flex items-start justify-between mb-5 relative z-10">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-blue-900/30">
                {workout.name.charAt(0).toUpperCase()}
                </div>
                <div>
                <h3 className="font-bold text-white leading-tight text-xl">{workout.name}</h3>
                <div className="text-xs text-zinc-500 flex items-center gap-1 mt-1 font-medium">
                    <span>{formatDate(workout.startTime)}</span>
                    
                    {/* Energy Indicator */}
                    {workout.energyLevel && (
                    <div className="flex items-center gap-0.5 ml-2 px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700">
                            {getEnergyIcon(workout.energyLevel)}
                            <span className="text-[10px] uppercase font-bold text-zinc-400">{workout.energyLevel}</span>
                    </div>
                    )}
                </div>
                </div>
            </div>
            <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                {onEditRequest && (
                    <button 
                    onClick={(e) => { e.stopPropagation(); onEditRequest(workout); }}
                    className="text-zinc-600 hover:text-blue-500 p-2 transition-colors"
                    >
                    <Edit2 className="w-5 h-5" />
                    </button>
                )}
                <button 
                onClick={(e) => { e.stopPropagation(); onDeleteRequest(workout.id); }} 
                className="text-zinc-600 hover:text-red-500 p-2 transition-colors"
                >
                <Trash className="w-5 h-5" />
                </button>
            </div>
        </div>

        {/* Post Workout Extra Badge */}
        {workout.postWorkoutAction && (
            <div className="relative z-10 mb-4 flex">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-900/40 to-blue-900/40 border border-blue-500/30 rounded-lg">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold text-blue-200 uppercase tracking-wide">
                        Bonus: {workout.postWorkoutAction}
                    </span>
                </div>
            </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-2 mb-5 py-4 border-y border-zinc-800/50 relative z-10 text-center">
            <div className="">
                <div className="text-xs uppercase text-zinc-500 font-bold tracking-wider mb-1">Time</div>
                <div className="text-base font-bold text-zinc-200">{Math.floor(workout.durationSeconds / 60)}m</div>
            </div>
            <div className="border-l border-zinc-800/50">
                <div className="text-xs uppercase text-zinc-500 font-bold tracking-wider mb-1">Volume</div>
                <div className="text-base font-bold text-zinc-200">{workout.volume.toLocaleString()}</div>
            </div>
            <div className="border-l border-zinc-800/50">
                <div className="text-xs uppercase text-zinc-500 font-bold tracking-wider mb-1">Best</div>
                <div className="text-base font-bold text-blue-400">
                {bestSet > 0 ? `${bestSet}` : '-'}
                </div>
            </div>
            <div className="border-l border-zinc-800/50">
                <div className="text-xs uppercase text-zinc-500 font-bold tracking-wider mb-1">Protein</div>
                <div className="text-base font-bold text-emerald-500">
                {protein}g
                </div>
            </div>
        </div>

        {/* Exercise Preview */}
        <div className="space-y-3 mb-5 relative z-10">
            {workout.exercises?.slice(0, 4).map((ex: any, i: number) => {
                const exDef = allExercises.find((e: any) => e.id === ex.exerciseId);
                const sets = ex.sets?.filter((s: any) => s.completed)?.length || 0;
                const topWeight = ex.sets?.reduce((m: number, s: any) => Math.max(m, parseFloat(s.weight as string)||0), 0) || 0;
                
                return (
                <div key={i} className="flex justify-between items-center text-sm py-1">
                    <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-zinc-500 w-5">{sets}x</span>
                    <span className="text-zinc-200 font-bold truncate max-w-[180px]">{exDef?.name || 'Unknown'}</span>
                    </div>
                    <span className="text-zinc-400 font-mono text-xs font-bold">{topWeight > 0 ? `${topWeight} kg` : ''}</span>
                </div>
                );
            })}
            {workout.exercises && workout.exercises.length > 4 && (
            <div className="text-xs text-blue-500/70 pt-2 font-bold uppercase tracking-wider">
                + {workout.exercises.length - 4} more exercises
            </div>
            )}
        </div>

        {/* Tags (Showing Primary + Secondary) */}
        <div className="flex flex-wrap gap-2 relative z-10">
            {muscles.slice(0, 4).map(m => (
            <span key={m} className="px-2.5 py-1 rounded-md bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 text-[10px] uppercase font-bold tracking-wide">
                {m}
            </span>
            ))}
            {muscles.length > 4 && <span className="text-zinc-500 text-[10px] self-center">...</span>}
        </div>
        </div>
    );
});

const History: React.FC<HistoryProps> = ({ workouts, onRefresh, onEditWorkout }) => {
  const allExercises = getExercises();
  const nutritionLogs = getNutritionLogs();
  const [workoutToDelete, setWorkoutToDelete] = useState<string | null>(null);
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutSession | null>(null);

  const confirmDelete = () => {
    if (workoutToDelete) {
      deleteWorkout(workoutToDelete);
      onRefresh();
      setWorkoutToDelete(null);
    }
  };

  // --- STATS CALCULATIONS ---
  const stats = useMemo(() => {
    const totalWorkouts = workouts.length;
    const totalVolume = workouts.reduce((acc, w) => acc + w.volume, 0);
    const totalSeconds = workouts.reduce((acc, w) => acc + w.durationSeconds, 0);
    
    // Favorite Muscle Calculation
    const muscleCounts: Record<string, number> = {};
    workouts.forEach(w => {
        w.exercises?.forEach(we => {
            const def = allExercises.find(e => e.id === we.exerciseId);
            if (def) {
                muscleCounts[def.muscleGroup] = (muscleCounts[def.muscleGroup] || 0) + 1;
                if (def.secondaryMuscles) {
                    def.secondaryMuscles.forEach(m => {
                        muscleCounts[m] = (muscleCounts[m] || 0) + 1;
                    });
                }
            }
        });
    });
    const favMuscleEntry = Object.entries(muscleCounts).sort((a,b) => b[1] - a[1])[0];
    const favMuscle = favMuscleEntry ? favMuscleEntry[0] : 'None';

    // Weekly Consistency
    const today = new Date();
    const last7Days = Array.from({length: 7}).map((_, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() - (6 - i));
        const key = getLocalDateKey(d);
        const hasWorkout = workouts.some(w => getLocalDateKey(new Date(w.startTime)) === key);
        return { day: d.toLocaleDateString(undefined, {weekday: 'narrow'}), hasWorkout, date: d.getDate() };
    });

    return {
        count: totalWorkouts,
        volume: totalVolume,
        hours: Math.round(totalSeconds / 3600),
        favMuscle: favMuscle,
        weekly: last7Days
    };
  }, [workouts, allExercises]);

  const formatLargeNumber = (num: number) => {
      return num.toLocaleString();
  };

  if (workouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-zinc-500 animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-black/50 border border-zinc-800">
          <Dumbbell className="w-10 h-10 opacity-20" />
        </div>
        <p className="font-bold text-xl text-zinc-300">No workouts recorded</p>
        <p className="text-sm mt-2">Time to get to work.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-32 px-4 pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* --- DASHBOARD SUMMARY HEADER --- */}
      <div className="space-y-4">
          <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black italic text-white tracking-tighter">DASHBOARD</h2>
              <div className="text-xs font-bold text-blue-500 bg-blue-900/10 px-3 py-1.5 rounded-md border border-blue-500/20">LIFETIME STATS</div>
          </div>

          {/* Weekly Strip */}
          <div className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800 shadow-lg flex justify-between items-center relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 opacity-50"></div>
             {stats.weekly.map((d, i) => (
                 <div key={i} className="flex flex-col items-center gap-2">
                     <span className="text-xs font-bold text-zinc-500 uppercase">{d.day}</span>
                     <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${d.hasWorkout ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 scale-110' : 'bg-zinc-800 text-zinc-600 border border-zinc-700/50'}`}>
                         {d.hasWorkout ? <Zap className="w-5 h-5 fill-current" /> : d.date}
                     </div>
                 </div>
             ))}
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
              {/* Volume */}
              <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-purple-600/10 rounded-full blur-xl -mr-4 -mt-4 group-hover:bg-purple-600/20 transition-colors"></div>
                  <div className="flex items-center gap-2 mb-2 text-purple-500">
                      <TrendingUp className="w-5 h-5" />
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Total Volume</span>
                  </div>
                  <div className="text-3xl font-black text-white">{formatLargeNumber(stats.volume)} <span className="text-sm font-medium text-zinc-600">kg</span></div>
              </div>

              {/* Workouts */}
              <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-blue-600/10 rounded-full blur-xl -mr-4 -mt-4 group-hover:bg-blue-600/20 transition-colors"></div>
                  <div className="flex items-center gap-2 mb-2 text-blue-500">
                      <Trophy className="w-5 h-5" />
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Sessions</span>
                  </div>
                  <div className="text-3xl font-black text-white">{stats.count}</div>
              </div>

               {/* Time */}
               <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-600/10 rounded-full blur-xl -mr-4 -mt-4 group-hover:bg-emerald-600/20 transition-colors"></div>
                  <div className="flex items-center gap-2 mb-2 text-emerald-500">
                      <Clock className="w-5 h-5" />
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Hours</span>
                  </div>
                  <div className="text-3xl font-black text-white">{stats.hours} <span className="text-sm font-medium text-zinc-600">hrs</span></div>
              </div>

              {/* Fav Muscle */}
              <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-orange-600/10 rounded-full blur-xl -mr-4 -mt-4 group-hover:bg-orange-600/20 transition-colors"></div>
                  <div className="flex items-center gap-2 mb-2 text-orange-500">
                      <Activity className="w-5 h-5" />
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Target</span>
                  </div>
                  <div className="text-xl font-black text-white truncate leading-8">{stats.favMuscle}</div>
              </div>
          </div>
      </div>

      <div className="w-full h-px bg-zinc-800/50 my-6"></div>
      
      <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest pl-1 mb-3">Recent Activity</h2>
      
      {workouts.map((workout, idx) => (
          <HistoryCard 
            key={workout.id} 
            workout={workout} 
            allExercises={allExercises} 
            nutritionLogs={nutritionLogs}
            onDeleteRequest={setWorkoutToDelete}
            onEditRequest={onEditWorkout}
            onSelect={setSelectedWorkout}
          />
      ))}

      <ConfirmationModal 
        isOpen={!!workoutToDelete}
        onCancel={() => setWorkoutToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Workout"
        description="Are you sure you want to delete this workout? This action cannot be undone."
        confirmText="Delete"
        isDestructive={true}
      />

      {selectedWorkout && (
          <WorkoutDetailModal 
            workout={selectedWorkout}
            onClose={() => setSelectedWorkout(null)}
          />
      )}
    </div>
  );
};

export default History;
