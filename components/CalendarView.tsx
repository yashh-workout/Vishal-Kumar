
import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Zap, Trophy, Dumbbell, Clock, Layers, Plus, X, Utensils, BatteryCharging, Sparkles, ClipboardList } from 'lucide-react';
import { WorkoutSession, Routine } from '../types';
import { getLocalDateKey, getExercises, getNutritionDay, getRoutines } from '../services/storage';
import WorkoutDetailModal from './WorkoutDetailModal';

interface CalendarViewProps {
  workouts: WorkoutSession[];
  onStartPastEmpty: (name: string, date: Date) => void;
  onStartPastRoutine: (routine: Routine, date: Date) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ workouts, onStartPastEmpty, onStartPastRoutine }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateKey, setSelectedDateKey] = useState(getLocalDateKey(new Date()));
  const [viewWorkout, setViewWorkout] = useState<WorkoutSession | null>(null);
  const [routines, setRoutines] = useState<Routine[]>([]);
  
  // Log Modal State
  const [logModalState, setLogModalState] = useState<{ isOpen: boolean, date: Date | null, view: 'menu' | 'routines' | 'name' }>({ isOpen: false, date: null, view: 'menu' });
  const [newWorkoutName, setNewWorkoutName] = useState('');

  const allExercises = getExercises();

  useEffect(() => {
    setRoutines(getRoutines());
  }, []);

  // --- DATA PROCESSING ---
  const workoutMap = useMemo(() => {
    const map: Record<string, WorkoutSession[]> = {};
    workouts.forEach(w => {
      const key = getLocalDateKey(new Date(w.startTime));
      if (!map[key]) map[key] = [];
      map[key].push(w);
    });
    return map;
  }, [workouts]);

  // Helper to get muscles for dot colors (fallback)
  const getDayMuscles = (sessions: WorkoutSession[]) => {
    const muscles = new Set<string>();
    sessions.forEach(s => {
        s.exercises.forEach(ex => {
            const def = allExercises.find(e => e.id === ex.exerciseId);
            if (def) muscles.add(def.muscleGroup);
        });
    });
    return Array.from(muscles);
  };

  const getMuscleColor = (m: string) => {
      switch(m) {
          case 'Chest': return 'bg-red-500';
          case 'Back': return 'bg-blue-500';
          case 'Legs': return 'bg-purple-500';
          case 'Shoulders': return 'bg-orange-500';
          case 'Arms': return 'bg-pink-500';
          case 'Core': return 'bg-emerald-500';
          case 'Cardio': return 'bg-yellow-500';
          default: return 'bg-zinc-500';
      }
  };

  // --- CALENDAR LOGIC ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const jumpToToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDateKey(getLocalDateKey(now));
  };

  // Generate Grid
  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  // Selected Day Data
  const selectedWorkouts = workoutMap[selectedDateKey] || [];
  const selectedDateObj = new Date(selectedDateKey + 'T12:00:00');
  const todayKey = getLocalDateKey(new Date());
  const isFuture = selectedDateKey > todayKey;

  const handleLogClick = () => {
      const [y, m, d] = selectedDateKey.split('-').map(Number);
      const targetDate = new Date(y, m - 1, d, 12, 0, 0);
      setLogModalState({ isOpen: true, date: targetDate, view: 'menu' });
      setNewWorkoutName('');
  };

  const handleRoutineSelect = (r: Routine) => {
      if (logModalState.date) {
          onStartPastRoutine(r, logModalState.date);
          setLogModalState({ isOpen: false, date: null, view: 'menu' });
      }
  };

  const handleEmptyStart = () => {
      if (logModalState.date && newWorkoutName.trim()) {
          onStartPastEmpty(newWorkoutName, logModalState.date);
          setLogModalState({ isOpen: false, date: null, view: 'menu' });
      }
  };

  return (
    <div className="flex flex-col h-full bg-black pb-32 animate-in fade-in duration-500">
        
        {/* Compact Header */}
        <div className="px-4 py-3 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 flex items-center justify-between sticky top-0 z-20">
            <h2 className="text-sm font-black italic text-white tracking-wider flex items-center gap-2">
                <CalIcon className="w-4 h-4 text-zinc-500" /> CALENDAR
            </h2>
            <button 
                onClick={jumpToToday}
                className="text-xs font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-full hover:bg-zinc-800 hover:text-white transition-all"
            >
                TODAY
            </button>
        </div>

        <div className="flex-1 overflow-y-auto">
            {/* Month Navigation & Legend */}
            <div className="pt-4 px-2 pb-0">
                <div className="flex items-center justify-between px-2 mb-4">
                    <button onClick={prevMonth} className="p-2 rounded-full hover:bg-zinc-900 text-zinc-500 hover:text-white transition-colors">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="text-base font-black text-white uppercase tracking-widest">
                        {currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                    </div>
                    <button onClick={nextMonth} className="p-2 rounded-full hover:bg-zinc-900 text-zinc-500 hover:text-white transition-colors">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                {/* Compact Routine Legend */}
                {routines.length > 0 && (
                    <div className="flex justify-center flex-wrap gap-2 px-4 mb-4">
                        {routines.map(r => (
                            <div key={r.id} className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color || '#3b82f6' }}></div>
                                <span className="text-xs font-bold text-zinc-500 uppercase tracking-tight">{r.name}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Aesthetic Circle Grid */}
            <div className="px-4 mb-6">
                {/* Day Labels */}
                <div className="grid grid-cols-7 mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                        <div key={d} className="text-xs font-bold text-zinc-500 text-center uppercase">{d}</div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-y-3 justify-items-center">
                    {days.map((day, idx) => {
                        if (!day) return <div key={`empty-${idx}`} className="w-8 h-8"></div>;

                        const d = new Date(year, month, day);
                        const key = getLocalDateKey(d);
                        const isSelected = key === selectedDateKey;
                        const isToday = key === todayKey;
                        const sessions = workoutMap[key];
                        const hasWorkout = sessions && sessions.length > 0;
                        const routineColor = hasWorkout && sessions[0].color ? sessions[0].color : null;
                        const muscles = hasWorkout && !routineColor ? getDayMuscles(sessions) : [];

                        return (
                            <button
                                key={key}
                                onClick={() => setSelectedDateKey(key)}
                                className={`
                                    w-9 h-9 rounded-full flex items-center justify-center relative transition-all duration-300 group
                                    ${isSelected ? 'scale-110 shadow-lg ring-1 ring-white/20' : 'hover:bg-zinc-900'}
                                    ${isToday && !isSelected && !hasWorkout ? 'border border-blue-500/50 text-blue-500' : ''}
                                `}
                                style={{
                                    backgroundColor: isSelected 
                                        ? (routineColor || '#2563eb') 
                                        : 'transparent',
                                    color: isSelected ? '#fff' : (hasWorkout ? '#e4e4e7' : '#71717a') 
                                }}
                            >
                                <span className="text-sm font-bold z-10">{day}</span>
                                
                                {/* Background Dot for non-selected workouts */}
                                {hasWorkout && !isSelected && (
                                    <div 
                                        className="absolute inset-0 rounded-full opacity-20"
                                        style={{ backgroundColor: routineColor || '#3b82f6' }}
                                    ></div>
                                )}

                                {/* Workout Indicator Dot (Bottom) */}
                                {hasWorkout && (
                                    <div className="absolute -bottom-1 flex gap-0.5 z-20">
                                        {routineColor ? (
                                            <div 
                                                className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : ''}`} 
                                                style={{ backgroundColor: isSelected ? undefined : routineColor }}
                                            />
                                        ) : (
                                            muscles.slice(0, 1).map((m, i) => (
                                                <div key={i} className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : getMuscleColor(m)}`} />
                                            ))
                                        )}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-zinc-900 w-full mb-4"></div>

            {/* Selected Day Details */}
            <div className="px-4 space-y-3 pb-8">
                <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest">
                        {selectedDateObj.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                    </h3>
                    
                    {!isFuture && (
                        <button 
                            onClick={handleLogClick}
                            className="text-xs font-bold text-blue-500 flex items-center gap-1 hover:text-white transition-colors"
                        >
                            <Plus className="w-4 h-4" /> LOG SESSION
                        </button>
                    )}
                </div>

                {selectedWorkouts.length === 0 ? (
                    <div className="py-8 flex flex-col items-center justify-center text-zinc-700 border border-dashed border-zinc-900 rounded-2xl">
                        <span className="text-xs font-bold uppercase tracking-wider opacity-50">
                            {isFuture ? 'Future' : 'Rest Day'}
                        </span>
                    </div>
                ) : (
                    selectedWorkouts.map(workout => (
                        <button 
                            key={workout.id} 
                            onClick={() => setViewWorkout(workout)}
                            className="w-full text-left bg-zinc-900/50 rounded-xl p-5 border border-zinc-800/50 hover:bg-zinc-900 transition-colors group relative overflow-hidden"
                        >
                            {/* Color Accent Bar */}
                            <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: workout.color || '#3b82f6' }}></div>
                            
                            <div className="flex justify-between items-center mb-3 pl-2">
                                <h4 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">{workout.name}</h4>
                                {workout.energyLevel === 'high' && <Zap className="w-4 h-4 text-yellow-500 fill-current" />}
                            </div>

                            <div className="flex gap-6 pl-2">
                                <div className="text-xs text-zinc-500 font-medium">
                                    <span className="text-zinc-300 font-bold">{Math.floor(workout.durationSeconds / 60)}</span> min
                                </div>
                                <div className="text-xs text-zinc-500 font-medium">
                                    <span className="text-zinc-300 font-bold">{workout.volume.toLocaleString()}</span> kg
                                </div>
                                <div className="text-xs text-zinc-500 font-medium">
                                    <span className="text-zinc-300 font-bold">{workout.exercises.length}</span> exercises
                                </div>
                            </div>
                        </button>
                    ))
                )}
            </div>
        </div>

        {/* WORKOUT DETAIL MODAL */}
        {viewWorkout && (
            <WorkoutDetailModal 
                workout={viewWorkout} 
                onClose={() => setViewWorkout(null)} 
            />
        )}

        {/* LOG OPTION MODAL */}
        {logModalState.isOpen && (
            <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setLogModalState({ isOpen: false, date: null, view: 'menu' })}>
                <div 
                    className="bg-zinc-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-800 shadow-2xl p-6 animate-in slide-in-from-bottom-10" 
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between mb-6">
                        {logModalState.view === 'menu' ? (
                            <h3 className="text-xl font-black italic text-white tracking-tighter">LOG SESSION</h3>
                        ) : (
                            <button 
                                onClick={() => setLogModalState(prev => ({ ...prev, view: 'menu' }))}
                                className="flex items-center gap-1 text-zinc-500 hover:text-white text-xs font-bold uppercase tracking-widest"
                            >
                                <ChevronLeft className="w-4 h-4" /> Back
                            </button>
                        )}
                        <button onClick={() => setLogModalState({ isOpen: false, date: null, view: 'menu' })} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white">
                            <X className="w-5 h-5"/>
                        </button>
                    </div>

                    {/* MENU VIEW */}
                    {logModalState.view === 'menu' && (
                        <div className="grid grid-cols-2 gap-4">
                            <button 
                                onClick={() => setLogModalState(prev => ({ ...prev, view: 'routines' }))}
                                className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 p-6 rounded-2xl flex flex-col items-center gap-3 transition-all"
                            >
                                <div className="p-3 bg-blue-600/20 text-blue-500 rounded-xl">
                                    <ClipboardList className="w-8 h-8" />
                                </div>
                                <span className="font-bold text-white text-sm">From Routine</span>
                            </button>
                            <button 
                                onClick={() => setLogModalState(prev => ({ ...prev, view: 'name' }))}
                                className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 p-6 rounded-2xl flex flex-col items-center gap-3 transition-all"
                            >
                                <div className="p-3 bg-emerald-600/20 text-emerald-500 rounded-xl">
                                    <Plus className="w-8 h-8" />
                                </div>
                                <span className="font-bold text-white text-sm">Empty Session</span>
                            </button>
                        </div>
                    )}

                    {/* ROUTINES LIST VIEW */}
                    {logModalState.view === 'routines' && (
                        <div className="space-y-3 max-h-[50vh] overflow-y-auto">
                            {routines.length === 0 ? (
                                <div className="text-center text-zinc-500 py-8 text-sm">No saved routines found.</div>
                            ) : (
                                routines.map(r => (
                                    <button 
                                        key={r.id}
                                        onClick={() => handleRoutineSelect(r)}
                                        className="w-full bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 p-4 rounded-xl flex items-center justify-between group transition-all"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: r.color || '#3b82f6' }}></div>
                                            <span className="font-bold text-white text-left">{r.name}</span>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-white" />
                                    </button>
                                ))
                            )}
                        </div>
                    )}

                    {/* NAME INPUT VIEW */}
                    {logModalState.view === 'name' && (
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 mb-2 block">Workout Name</label>
                                <input 
                                    value={newWorkoutName}
                                    onChange={e => setNewWorkoutName(e.target.value)}
                                    placeholder="e.g. Leg Destruction"
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-white font-bold text-lg focus:border-blue-500 outline-none"
                                    autoFocus
                                />
                            </div>
                            <button 
                                onClick={handleEmptyStart}
                                disabled={!newWorkoutName.trim()}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Start Logging
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}
    </div>
  );
};

export default CalendarView;
