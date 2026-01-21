
import React, { useMemo } from 'react';
import { X, Calendar, Clock, Trophy, Battery, BatteryCharging, BatteryWarning, Sparkles, Utensils, Target, BarChart3, GripHorizontal } from 'lucide-react';
import { WorkoutSession, MuscleGroup } from '../types';
import { getExercises, getNutritionDay, getLocalDateKey } from '../services/storage';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';

interface WorkoutDetailModalProps {
  workout: WorkoutSession;
  onClose: () => void;
  overrideProtein?: number;
  overrideCalories?: number;
}

const WorkoutDetailModal: React.FC<WorkoutDetailModalProps> = ({ workout, onClose, overrideProtein, overrideCalories }) => {
  const allExercises = getExercises();
  const dateKey = getLocalDateKey(new Date(workout.startTime));
  const nutrition = getNutritionDay(dateKey);
  
  // Use overrides if provided (for social posts), otherwise local data
  const protein = overrideProtein !== undefined ? overrideProtein : (nutrition ? nutrition.entries.reduce((sum, e) => sum + e.protein, 0) : 0);
  const calories = overrideCalories !== undefined ? overrideCalories : (nutrition ? nutrition.entries.reduce((sum, e) => sum + e.calories, 0) : 0);

  // --- MUSCLE SPLIT CALCULATION ---
  const muscleData = useMemo(() => {
    const distribution: Record<string, number> = {};
    let totalSets = 0;

    workout.exercises.forEach(ex => {
        const def = allExercises.find(e => e.id === ex.exerciseId);
        if (def) {
            const setScan = ex.sets.filter(s => s.completed).length || 0;
            if (setScan > 0) {
                // Primary Muscle
                distribution[def.muscleGroup] = (distribution[def.muscleGroup] || 0) + setScan;
                totalSets += setScan;
            }
        }
    });

    const data = Object.entries(distribution)
        .map(([name, value]) => ({
            name,
            value,
            percentage: Math.round((value / totalSets) * 100)
        }))
        .sort((a, b) => b.value - a.value); // Sort highest usage first

    return data;
  }, [workout, allExercises]);

  // --- VOLUME PER EXERCISE CHART ---
  const volumeData = useMemo(() => {
      return workout.exercises.map(ex => {
          const def = allExercises.find(e => e.id === ex.exerciseId);
          const vol = ex.sets.reduce((acc, s) => acc + (parseFloat(s.weight.toString()) * parseFloat(s.reps.toString()) || 0), 0);
          return {
              name: def?.name || 'Unknown',
              volume: vol
          };
      }).filter(d => d.volume > 0);
  }, [workout, allExercises]);

  const getEnergyIcon = (level?: string) => {
      switch(level) {
          case 'high': return <BatteryCharging className="w-4 h-4 text-purple-500" />;
          case 'normal': return <Battery className="w-4 h-4 text-blue-500" />;
          case 'low': return <BatteryWarning className="w-4 h-4 text-red-500" />;
          default: return <Battery className="w-4 h-4 text-zinc-500" />;
      }
  };

  const getMuscleColor = (muscle: string) => {
      switch(muscle) {
          case MuscleGroup.CHEST: return '#ef4444'; // Red
          case MuscleGroup.LATS: 
          case MuscleGroup.UPPER_BACK: 
          case MuscleGroup.LOWER_BACK: return '#3b82f6'; // Blue
          case MuscleGroup.LEGS: return '#a855f7'; // Purple
          case MuscleGroup.SHOULDERS: return '#f97316'; // Orange
          case MuscleGroup.ARMS: return '#ec4899'; // Pink
          case MuscleGroup.CORE: return '#10b981'; // Emerald
          default: return '#71717a'; // Zinc
      }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-end sm:items-center justify-center animate-in fade-in duration-200" onClick={onClose}>
        <div 
            className="bg-zinc-950 w-full sm:max-w-xl h-[90vh] sm:h-[85vh] rounded-t-3xl sm:rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-10" 
            onClick={e => e.stopPropagation()}
        >
            {/* HEADER */}
            <div className="px-6 py-4 border-b border-zinc-800 bg-zinc-900/90 flex justify-between items-center sticky top-0 z-20 backdrop-blur-md">
                <div>
                    <h3 className="font-black italic text-white text-xl tracking-tighter" style={{ color: workout.color }}>{workout.name}</h3>
                    <div className="flex items-center gap-3 text-xs font-bold text-zinc-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(workout.startTime).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {Math.floor(workout.durationSeconds / 60)}m {workout.durationSeconds % 60}s</span>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
                    <X className="w-6 h-6"/>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
                
                {/* 1. KEY STATS GRID */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 flex flex-col items-center justify-center text-center">
                        <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Volume</div>
                        <div className="text-2xl font-black text-white">{workout.volume.toLocaleString()} <span className="text-sm text-zinc-600 font-bold">kg</span></div>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 flex flex-col items-center justify-center text-center">
                        <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Sets</div>
                        <div className="text-2xl font-black text-white">
                            {workout.exercises.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0)}
                        </div>
                    </div>
                    
                    {(workout.energyLevel || workout.postWorkoutAction) && (
                        <div className="col-span-2 grid grid-cols-2 gap-3">
                             {workout.energyLevel && (
                                <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800 flex items-center gap-3">
                                    <div className="p-2 bg-zinc-800 rounded-lg">
                                        {getEnergyIcon(workout.energyLevel)}
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold text-zinc-500 uppercase">Energy</div>
                                        <div className="text-white font-bold capitalize text-sm">{workout.energyLevel}</div>
                                    </div>
                                </div>
                             )}
                             {workout.postWorkoutAction && (
                                <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800 flex items-center gap-3">
                                    <div className="p-2 bg-purple-900/20 rounded-lg">
                                        <Sparkles className="w-4 h-4 text-purple-500" />
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold text-zinc-500 uppercase">Bonus</div>
                                        <div className="text-white font-bold text-sm truncate max-w-[120px]" title={workout.postWorkoutAction}>
                                            {workout.postWorkoutAction}
                                        </div>
                                    </div>
                                </div>
                             )}
                        </div>
                    )}
                </div>

                {/* 2. MUSCLE SPLIT GRAPH */}
                {muscleData.length > 0 && (
                    <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-5 shadow-lg">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Target className="w-4 h-4 text-blue-500" /> Muscle Split (By Sets)
                        </h4>
                        <div className="h-40 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={muscleData} layout="vertical" barSize={12} margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#27272a" />
                                    <XAxis type="number" hide />
                                    <YAxis 
                                        type="category" 
                                        dataKey="name" 
                                        tick={{ fill: '#a1a1aa', fontSize: 10, fontWeight: 700 }} 
                                        width={70} 
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip 
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                                        itemStyle={{ color: '#fff' }}
                                        formatter={(val: number) => [`${val} Sets`]}
                                    />
                                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                        {muscleData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={getMuscleColor(entry.name)} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-4 justify-center">
                            {muscleData.map(m => (
                                <div key={m.name} className="flex items-center gap-1.5 bg-black/30 px-2 py-1 rounded-md border border-zinc-800">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getMuscleColor(m.name) }}></div>
                                    <div className="text-[10px] font-bold text-zinc-400 uppercase">{m.name} {m.percentage}%</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. VOLUME BY EXERCISE (NEW GRAPH) */}
                {volumeData.length > 0 && (
                    <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-5 shadow-lg">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-emerald-500" /> Volume Breakdown
                        </h4>
                        <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={volumeData} barSize={20}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                                    <XAxis 
                                        dataKey="name" 
                                        stroke="#71717a" 
                                        fontSize={10} 
                                        tickLine={false} 
                                        axisLine={false} 
                                        dy={10}
                                        tickFormatter={(val) => val.length > 8 ? val.slice(0, 8) + '..' : val}
                                        interval={0}
                                    />
                                    <YAxis hide />
                                    <Tooltip 
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                                        itemStyle={{ color: '#fff' }}
                                        formatter={(val: number) => [`${val.toLocaleString()} kg`]}
                                    />
                                    <Bar dataKey="volume" fill="#10b981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="text-[10px] text-zinc-500 text-center mt-2 font-medium">Volume load per exercise (kg)</div>
                    </div>
                )}

                {/* 4. NUTRITION SNAPSHOT */}
                <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl p-4 border border-zinc-700 shadow-lg">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Utensils className="w-4 h-4 text-emerald-500" /> Fuel on this day
                    </h4>
                    <div className="flex gap-8 items-center justify-center">
                        <div className="text-center">
                            <div className="text-3xl font-black text-white">{protein}g</div>
                            <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Protein</div>
                        </div>
                        {/* Only show calories if available (local usually) */}
                        {calories > 0 && (
                            <>
                                <div className="w-px bg-zinc-700 h-10"></div>
                                <div className="text-center">
                                    <div className="text-3xl font-black text-white">{calories}</div>
                                    <div className="text-[10px] text-orange-500 font-bold uppercase tracking-wider">Calories</div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* 5. DETAILED EXERCISE LOG */}
                <div className="space-y-4">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                        <GripHorizontal className="w-4 h-4" /> Session Log
                    </h4>
                    {workout.exercises.map((ex, i) => {
                        const def = allExercises.find(e => e.id === ex.exerciseId);
                        return (
                            <div key={i} className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
                                <div className="p-4 bg-zinc-900/50 border-b border-zinc-800 flex justify-between items-center">
                                    <div>
                                        <div className="font-bold text-blue-100 text-base">{def?.name || 'Unknown Exercise'}</div>
                                        <div className="text-[10px] text-zinc-500 font-bold uppercase">{def?.muscleGroup}</div>
                                    </div>
                                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 border border-zinc-700">
                                        {i + 1}
                                    </div>
                                </div>
                                
                                <div className="p-2">
                                    <div className="grid grid-cols-4 text-[10px] font-bold text-zinc-600 uppercase mb-2 px-3 text-center">
                                        <span className="text-left">Set</span>
                                        <span>kg</span>
                                        <span>Reps</span>
                                        <span className="text-right">Type</span>
                                    </div>
                                    <div className="space-y-1">
                                        {ex.sets.map((set, sIdx) => (
                                            <div key={sIdx} className={`grid grid-cols-4 text-sm px-3 py-2.5 rounded-xl items-center text-center ${set.completed ? 'bg-zinc-800/30' : 'bg-red-900/10 opacity-60'}`}>
                                                <div className="font-bold text-zinc-500 text-left flex items-center gap-2">
                                                    <span className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-[10px]">{sIdx + 1}</span>
                                                </div>
                                                <div className="font-mono font-bold text-white">{set.weight || '-'}</div>
                                                <div className="font-mono font-bold text-white">{set.reps || '-'}</div>
                                                <div className="text-right">
                                                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-md ${
                                                        set.type === 'warmup' ? 'bg-orange-900/30 text-orange-400' :
                                                        set.type === 'failure' ? 'bg-red-900/30 text-red-400' :
                                                        set.type === 'drop' ? 'bg-purple-900/30 text-purple-400' :
                                                        'bg-zinc-800 text-zinc-400'
                                                    }`}>
                                                        {set.type === 'normal' ? 'Norm' : set.type}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    </div>
  );
};

export default WorkoutDetailModal;
