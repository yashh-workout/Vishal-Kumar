
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Trash2, Check, Plus, Clock, Save, MoreVertical, X, Settings, Timer, MoreHorizontal, Trophy, ChevronLeft, Layers, Hash, Dumbbell, Play, Pause, RotateCcw, Flag, AlertTriangle, Edit2, Battery, BatteryCharging, BatteryWarning, Sparkles, User, Smile, Utensils, Info, AlertCircle, RefreshCw, GripVertical, Move } from 'lucide-react';
import { WorkoutSession, WorkoutExercise, WorkoutSet, Exercise, EnergyLevel, Achievement, MuscleGroup, ProteinPreset } from '../types';
import { saveActiveWorkout, saveWorkout, getExercises, getLastExercisePerformance, getNutritionDay, getLocalDateKey, addNutritionEntry, getProteinPresets } from '../services/storage';
import { processWorkoutGamification } from '../services/gamification';
import ExerciseList from './ExerciseList';
import LevelUpModal from './LevelUpModal';
import ExercisePreviewModal from './ExercisePreviewModal';

interface WorkoutSessionViewProps {
  initialWorkout: WorkoutSession;
  onFinish: () => void;
  onCancel: () => void;
  isEditingPast?: boolean;
}

// --- MEMOIZED EXERCISE ITEM TO PREVENT RE-RENDERS ON TIMER TICK ---
const ExerciseItem = React.memo(({ 
    ex, 
    exIdx, 
    getExerciseName, 
    getExerciseDef, 
    onViewExercise, 
    onMenuOpen, 
    activeMenuId, 
    onAddSet, 
    onRemoveSet, 
    onUpdateSet, 
    onToggleComplete, 
    onChangeSetType,
    onReplace,
    onReorder,
    onRemoveExercise
}: any) => {
    const def = getExerciseDef(ex.exerciseId);
    return (
        <div className="space-y-4 animate-in fade-in duration-300">
            {/* Exercise Header */}
            <div className="flex items-center justify-between px-1">
                <button 
                    onClick={() => def && onViewExercise(def)}
                    className="flex items-center gap-2 group"
                >
                        <h3 className="font-bold text-xl text-blue-100 group-hover:text-blue-400 transition-colors text-left">{getExerciseName(ex.exerciseId)}</h3>
                        <Info className="w-5 h-5 text-zinc-600 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                </button>
                
                <div className="relative">
                    <button 
                        onClick={() => onMenuOpen(activeMenuId === ex.id ? null : ex.id)}
                        className="text-zinc-600 hover:text-white transition-colors p-2 bg-zinc-900/50 rounded-lg"
                    >
                        <MoreHorizontal className="w-5 h-5" />
                    </button>
                    
                    {/* Context Menu */}
                    {activeMenuId === ex.id && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => onMenuOpen(null)}></div>
                            <div className="absolute right-0 top-full mt-2 w-48 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                <button 
                                    onClick={() => onReplace(exIdx)}
                                    className="w-full text-left px-4 py-3 hover:bg-zinc-800 text-sm font-bold text-zinc-300 flex items-center gap-2"
                                >
                                    <RefreshCw className="w-4 h-4" /> Replace
                                </button>
                                <button 
                                    onClick={onReorder}
                                    className="w-full text-left px-4 py-3 hover:bg-zinc-800 text-sm font-bold text-zinc-300 flex items-center gap-2"
                                >
                                    <Move className="w-4 h-4" /> Reorder
                                </button>
                                <div className="h-px bg-zinc-800 my-0"></div>
                                <button 
                                    onClick={() => onRemoveExercise(exIdx)}
                                    className="w-full text-left px-4 py-3 hover:bg-red-900/20 text-sm font-bold text-red-500 flex items-center gap-2"
                                >
                                    <Trash2 className="w-4 h-4" /> Remove
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Notes (if any) */}
            {ex.notes && (
                <div className="bg-blue-900/10 border border-blue-900/30 rounded-lg p-2 text-xs text-blue-300 font-medium flex items-center gap-2 mx-1">
                    <Info className="w-3.5 h-3.5 flex-shrink-0" />
                    {ex.notes}
                </div>
            )}

            {/* Sets Grid */}
            <div className="space-y-2">
                <div className="grid grid-cols-10 gap-3 text-xs font-bold text-zinc-500 uppercase tracking-widest text-center px-2">
                    <div className="col-span-1">Set</div>
                    <div className="col-span-3">kg</div>
                    <div className="col-span-3">Reps</div>
                    <div className="col-span-3">Done</div>
                </div>

                {ex.sets.map((set: WorkoutSet, setIdx: number) => {
                    const inputColor = set.completed ? 'text-emerald-400' : 'text-zinc-500 focus:text-white';

                    return (
                        <div key={set.id} className={`grid grid-cols-10 gap-3 items-center bg-zinc-900 border rounded-xl p-1.5 transition-all ${set.completed ? 'border-emerald-500/30 bg-emerald-900/5' : 'border-zinc-800'}`}>
                            
                            {/* Set Number / Type */}
                            <button 
                                onClick={() => onChangeSetType(exIdx, setIdx)}
                                className={`col-span-1 h-11 flex items-center justify-center rounded-lg text-xs font-bold uppercase transition-colors ${
                                    set.type === 'warmup' ? 'text-orange-500 bg-orange-900/10' :
                                    set.type === 'failure' ? 'text-red-500 bg-red-900/10' :
                                    set.type === 'drop' ? 'text-purple-500 bg-purple-900/10' :
                                    'text-zinc-400 bg-zinc-800'
                                }`}
                            >
                                {set.type === 'normal' ? setIdx + 1 : set.type.charAt(0).toUpperCase()}
                            </button>

                            {/* Weight Input */}
                            <div className="col-span-3 relative h-11">
                                <input 
                                    type="number" 
                                    className={`w-full h-full bg-zinc-950 border border-zinc-800 rounded-lg text-center font-bold text-base focus:border-blue-500 outline-none transition-colors ${inputColor}`}
                                    placeholder="-"
                                    value={set.weight}
                                    onChange={(e) => onUpdateSet(exIdx, setIdx, 'weight', e.target.value)}
                                    onFocus={(e) => e.target.select()}
                                />
                            </div>

                            {/* Reps Input */}
                            <div className="col-span-3 relative h-11">
                                <input 
                                    type="number" 
                                    className={`w-full h-full bg-zinc-950 border border-zinc-800 rounded-lg text-center font-bold text-base focus:border-blue-500 outline-none transition-colors ${inputColor}`}
                                    placeholder="-"
                                    value={set.reps}
                                    onChange={(e) => onUpdateSet(exIdx, setIdx, 'reps', e.target.value)}
                                    onFocus={(e) => e.target.select()}
                                />
                            </div>

                            {/* Complete Button */}
                            <button 
                                onClick={() => onToggleComplete(exIdx, setIdx)}
                                className={`col-span-3 h-11 rounded-lg flex items-center justify-center transition-all active:scale-95 ${set.completed ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/20' : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'}`}
                            >
                                <Check className="w-6 h-6" strokeWidth={3} />
                            </button>
                        </div>
                    );
                })}
                
                {/* Add Set / Remove Set Actions */}
                <div className="flex gap-2 mt-2">
                        <button 
                        onClick={() => onAddSet(exIdx)}
                        className="flex-1 py-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl text-xs font-bold text-zinc-400 hover:text-white uppercase tracking-wider flex items-center justify-center gap-1 transition-all"
                        >
                        <Plus className="w-4 h-4" /> Add Set
                        </button>
                        {ex.sets.length > 0 && (
                            <button 
                            onClick={() => onRemoveSet(exIdx, ex.sets.length - 1)}
                            className="px-4 py-3 bg-zinc-900 border border-zinc-800 hover:border-red-900/50 rounded-xl text-zinc-500 hover:text-red-500 transition-all"
                            >
                            <Trash2 className="w-4 h-4" />
                            </button>
                        )}
                </div>
            </div>
        </div>
    );
});

// --- SUB-COMPONENT: REORDER MODAL ---
const ReorderModal = ({ 
    exercises, 
    onClose, 
    onSave,
    getExerciseName 
}: { 
    exercises: WorkoutExercise[], 
    onClose: () => void, 
    onSave: (newOrder: WorkoutExercise[]) => void,
    getExerciseName: (id: string) => string
}) => {
    const [items, setItems] = useState(exercises);
    const [draggedItem, setDraggedItem] = useState<number | null>(null);

    const onDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        setDraggedItem(index);
        e.dataTransfer.effectAllowed = "move";
        // Optional: Custom ghost image logic could go here
    };

    const onDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        e.preventDefault(); // Necessary to allow dropping
        if (draggedItem === null || draggedItem === index) return;

        const newItems = [...items];
        const item = newItems[draggedItem];
        newItems.splice(draggedItem, 1);
        newItems.splice(index, 0, item);
        
        setItems(newItems);
        setDraggedItem(index);
    };

    const onDragEnd = () => {
        setDraggedItem(null);
    };

    return (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
            <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
                    <h3 className="font-black italic text-white text-lg uppercase tracking-tighter">REORDER EXERCISES</h3>
                    <button onClick={onClose} className="p-1 text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {items.map((ex, idx) => (
                        <div 
                            key={ex.id} 
                            draggable
                            onDragStart={(e) => onDragStart(e, idx)}
                            onDragOver={(e) => onDragOver(e, idx)}
                            onDragEnd={onDragEnd}
                            className={`p-3 rounded-xl flex items-center gap-3 border transition-all cursor-grab active:cursor-grabbing ${
                                draggedItem === idx 
                                ? 'bg-blue-600/20 border-blue-500/50 scale-[1.02] shadow-lg z-10' 
                                : 'bg-zinc-800/50 border-zinc-700/50 hover:bg-zinc-800'
                            }`}
                        >
                            <div className="p-2 text-zinc-500">
                                <GripVertical className="w-5 h-5" />
                            </div>
                            <span className="font-bold text-white text-sm truncate max-w-[240px] select-none">
                                {getExerciseName(ex.exerciseId)}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-zinc-800 bg-zinc-950">
                    <button 
                        onClick={() => onSave(items)}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-900/20"
                    >
                        Save New Order
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- SUB-COMPONENT: TIME TOOLS MODAL ---
const TimeToolsModal = ({ onClose }: { onClose: () => void }) => {
    const [mode, setMode] = useState<'stopwatch' | 'timer'>('stopwatch');
    
    // Stopwatch State
    const [swTime, setSwTime] = useState(0);
    const [swRunning, setSwRunning] = useState(false);
    const [laps, setLaps] = useState<number[]>([]);

    // Timer State
    const [tmTime, setTmTime] = useState(0); // in seconds
    const [tmRunning, setTmRunning] = useState(false);
    const [tmInput, setTmInput] = useState('60');

    // Refs for intervals
    const swRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const tmRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Stopwatch Logic
    useEffect(() => {
        if (swRunning) {
            const startTime = Date.now() - swTime;
            swRef.current = setInterval(() => {
                setSwTime(Date.now() - startTime);
            }, 10);
        } else {
            if (swRef.current) clearInterval(swRef.current);
        }
        return () => { if (swRef.current) clearInterval(swRef.current); };
    }, [swRunning]);

    // Timer Logic
    useEffect(() => {
        if (tmRunning && tmTime > 0) {
            tmRef.current = setInterval(() => {
                setTmTime(t => {
                    if (t <= 1) {
                        setTmRunning(false);
                        return 0;
                    }
                    return t - 1;
                });
            }, 1000);
        } else {
            if (tmRef.current) clearInterval(tmRef.current);
            if (tmTime === 0) setTmRunning(false);
        }
        return () => { if (tmRef.current) clearInterval(tmRef.current); };
    }, [tmRunning, tmTime]);

    const formatSW = (ms: number) => {
        const m = Math.floor(ms / 60000);
        const s = Math.floor((ms % 60000) / 1000);
        const cs = Math.floor((ms % 1000) / 10);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
    };

    const formatTM = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
            <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
                {/* Header Tabs */}
                <div className="flex border-b border-zinc-800">
                    <button 
                        onClick={() => setMode('stopwatch')}
                        className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${mode === 'stopwatch' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        Stopwatch
                    </button>
                    <button 
                        onClick={() => setMode('timer')}
                        className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${mode === 'timer' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        Timer
                    </button>
                </div>

                <div className="p-6">
                    {mode === 'stopwatch' ? (
                        <div className="flex flex-col items-center">
                            <div className="font-mono text-5xl font-black text-white tracking-wider mb-8 tabular-nums">
                                {formatSW(swTime)}
                            </div>
                            <div className="flex gap-4 w-full mb-6">
                                <button 
                                    onClick={() => setSwRunning(!swRunning)}
                                    className={`flex-1 py-4 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 ${swRunning ? 'bg-red-600 hover:bg-red-500' : 'bg-blue-600 hover:bg-blue-500'}`}
                                >
                                    {swRunning ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                                    {swRunning ? 'STOP' : 'START'}
                                </button>
                                {swRunning ? (
                                    <button 
                                        onClick={() => setLaps([swTime, ...laps])}
                                        className="px-6 bg-zinc-800 rounded-xl text-zinc-300 hover:bg-zinc-700 font-bold"
                                    >
                                        <Flag className="w-5 h-5" />
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => { setSwTime(0); setLaps([]); }}
                                        className="px-6 bg-zinc-800 rounded-xl text-zinc-300 hover:bg-zinc-700 font-bold"
                                    >
                                        <RotateCcw className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                            {laps.length > 0 && (
                                <div className="w-full h-32 overflow-y-auto bg-zinc-950/50 rounded-xl border border-zinc-800">
                                    {laps.map((l, i) => (
                                        <div key={i} className="flex justify-between p-3 border-b border-zinc-800/50 text-sm font-mono text-zinc-400">
                                            <span>Lap {laps.length - i}</span>
                                            <span>{formatSW(l)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                             <div className={`font-mono text-5xl font-black tracking-wider mb-8 tabular-nums ${tmTime === 0 ? 'text-zinc-600' : 'text-white'}`}>
                                {formatTM(tmTime)}
                            </div>
                            
                            {!tmRunning && tmTime === 0 && (
                                <div className="grid grid-cols-4 gap-2 w-full mb-6">
                                    <button onClick={() => setTmTime(30)} className="bg-zinc-800 hover:bg-zinc-700 py-2 rounded-lg text-xs font-bold text-zinc-300">30s</button>
                                    <button onClick={() => setTmTime(60)} className="bg-zinc-800 hover:bg-zinc-700 py-2 rounded-lg text-xs font-bold text-zinc-300">60s</button>
                                    <button onClick={() => setTmTime(90)} className="bg-zinc-800 hover:bg-zinc-700 py-2 rounded-lg text-xs font-bold text-zinc-300">90s</button>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            className="w-full h-full bg-zinc-950 border border-zinc-800 rounded-lg text-center text-white text-sm font-bold focus:border-blue-500 outline-none" 
                                            placeholder="Custom"
                                            value={tmInput}
                                            onChange={e => setTmInput(e.target.value)}
                                            onBlur={() => { if(tmInput) setTmTime(parseInt(tmInput) || 0)}}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-4 w-full">
                                <button 
                                    onClick={() => setTmRunning(!tmRunning)}
                                    className={`flex-1 py-4 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 ${tmRunning ? 'bg-red-600 hover:bg-red-500' : 'bg-blue-600 hover:bg-blue-500'}`}
                                >
                                    {tmRunning ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                                    {tmRunning ? 'STOP' : 'START'}
                                </button>
                                <button 
                                    onClick={() => { setTmTime(0); setTmRunning(false); }}
                                    className="px-6 bg-zinc-800 rounded-xl text-zinc-300 hover:bg-zinc-700 font-bold"
                                >
                                    <RotateCcw className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- MAIN WORKOUT VIEW ---
const WorkoutSessionView: React.FC<WorkoutSessionViewProps> = ({ initialWorkout, onFinish, onCancel, isEditingPast = false }) => {
  const [workout, setWorkout] = useState<WorkoutSession>(initialWorkout);
  // Separate elapsed seconds from workout object to prevent full re-renders of list
  const [elapsedSeconds, setElapsedSeconds] = useState(initialWorkout.durationSeconds || 0);
  
  const [isPaused, setIsPaused] = useState(isEditingPast ? true : false); // Start paused if editing
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showTimeTools, setShowTimeTools] = useState(false);
  
  // Validation State
  const [showDurationWarning, setShowDurationWarning] = useState(false);
  const [showEmptyWarning, setShowEmptyWarning] = useState(false);
  const [manualDuration, setManualDuration] = useState('');

  // Finish Modal State
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>(initialWorkout.energyLevel || 'normal');
  const [proteinIntake, setProteinIntake] = useState('');
  const [proteinPresets, setProteinPresets] = useState<ProteinPreset[]>([]);

  // Gamification State
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpData, setLevelUpData] = useState<any>(null);

  // Exercise Management
  const [viewExercise, setViewExercise] = useState<Exercise | null>(null);
  const [activeMenuExerciseId, setActiveMenuExerciseId] = useState<string | null>(null);
  const [showReorderModal, setShowReorderModal] = useState(false);
  
  // Replace Logic
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);

  // --- OPTIMIZED TIMER LOGIC ---
  const workoutRef = useRef(workout);
  const elapsedRef = useRef(elapsedSeconds);

  // Sync Refs
  useEffect(() => { workoutRef.current = workout; }, [workout]);
  useEffect(() => { elapsedRef.current = elapsedSeconds; }, [elapsedSeconds]);

  // Timer Ticking (UI Only)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (!isPaused && !showFinishModal && !showLevelUp && !showDurationWarning && !showEmptyWarning && !isEditingPast) {
      interval = setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPaused, showFinishModal, showLevelUp, showDurationWarning, showEmptyWarning, isEditingPast]);

  // Throttled Auto-Save (Every 10 seconds instead of 1)
  useEffect(() => {
    if (isEditingPast) return;
    
    const saveInterval = setInterval(() => {
        // Construct snapshot with current refs
        const snapshot = { ...workoutRef.current, durationSeconds: elapsedRef.current };
        saveActiveWorkout(snapshot);
    }, 10000); // 10s throttle

    return () => clearInterval(saveInterval);
  }, [isEditingPast]);

  // Load Presets when Finish Modal opens
  useEffect(() => {
      if (showFinishModal) {
          setProteinPresets(getProteinPresets());
      }
  }, [showFinishModal]);

  // Live Stats
  const sessionStats = useMemo(() => {
     let vol = 0, sets = 0, reps = 0;
     workout.exercises.forEach(ex => ex.sets.forEach(s => {
         if(s.completed) {
             vol += (parseFloat(s.weight.toString()) || 0) * (parseFloat(s.reps.toString()) || 0);
             sets++;
             reps += (parseFloat(s.reps.toString()) || 0);
         }
     }));
     return { vol, sets, reps };
  }, [workout]);

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleUpdate = (updatedWorkout: WorkoutSession) => {
      setWorkout(updatedWorkout);
      // We don't save immediately here to avoid IO lag on every keystroke
      // The interval handles auto-save. 
      // We can trigger an immediate save if needed for critical actions, but interval is usually fine.
  };

  const addExercise = useCallback((exercise: Exercise) => {
    if (replaceIndex !== null) {
        // Replace logic
        setWorkout(prev => {
            const updated = { ...prev };
            updated.exercises = [...prev.exercises];
            updated.exercises[replaceIndex] = {
                ...updated.exercises[replaceIndex],
                exerciseId: exercise.id,
                sets: updated.exercises[replaceIndex].sets.map(s => ({
                    ...s,
                    weight: '', 
                    completed: false
                }))
            };
            return updated;
        });
        setReplaceIndex(null);
    } else {
        // Add logic
        setWorkout(prev => {
            const newEx: WorkoutExercise = {
                id: Date.now().toString(),
                exerciseId: exercise.id,
                sets: [
                    { id: Date.now().toString(), reps: '', weight: '', completed: false, type: 'normal' }
                ]
            };
            return { ...prev, exercises: [...prev.exercises, newEx] };
        });
    }
    setShowAddExercise(false);
  }, [replaceIndex]);

  const removeExercise = useCallback((exIdx: number) => {
      setWorkout(prev => {
          const updated = { ...prev };
          updated.exercises = [...prev.exercises]; // shallow copy array
          updated.exercises.splice(exIdx, 1);
          return updated;
      });
      setActiveMenuExerciseId(null);
  }, []);

  const handleReorder = useCallback((newOrder: WorkoutExercise[]) => {
      setWorkout(prev => ({ ...prev, exercises: newOrder }));
      setShowReorderModal(false);
      setActiveMenuExerciseId(null);
  }, []);

  const addSet = useCallback((exIdx: number) => {
      setWorkout(prev => {
          const updated = { ...prev };
          updated.exercises = [...updated.exercises];
          updated.exercises[exIdx] = { ...updated.exercises[exIdx] };
          updated.exercises[exIdx].sets = [...updated.exercises[exIdx].sets];

          const previousSet = updated.exercises[exIdx].sets[updated.exercises[exIdx].sets.length - 1];

          updated.exercises[exIdx].sets.push({
              id: Date.now().toString(),
              reps: previousSet ? previousSet.reps : '', 
              weight: previousSet ? previousSet.weight : '', 
              completed: false,
              type: 'normal'
          });
          return updated;
      });
  }, []);

  const removeSet = useCallback((exIdx: number, setIdx: number) => {
      setWorkout(prev => {
          const updated = { ...prev };
          updated.exercises = [...updated.exercises];
          updated.exercises[exIdx] = { ...updated.exercises[exIdx] };
          updated.exercises[exIdx].sets = [...updated.exercises[exIdx].sets];
          updated.exercises[exIdx].sets.splice(setIdx, 1);
          return updated;
      });
  }, []);

  const updateSet = useCallback((exIdx: number, setIdx: number, field: keyof WorkoutSet, value: any) => {
      setWorkout(prev => {
          const updated = { ...prev };
          updated.exercises = [...updated.exercises];
          updated.exercises[exIdx] = { ...updated.exercises[exIdx] };
          updated.exercises[exIdx].sets = [...updated.exercises[exIdx].sets];
          
          updated.exercises[exIdx].sets[setIdx] = {
              ...updated.exercises[exIdx].sets[setIdx],
              [field]: value
          };

          // Propagation Logic
          if (field === 'weight' || field === 'reps') {
              for (let i = setIdx + 1; i < updated.exercises[exIdx].sets.length; i++) {
                  if (!updated.exercises[exIdx].sets[i].completed) {
                      updated.exercises[exIdx].sets[i] = {
                          ...updated.exercises[exIdx].sets[i],
                          [field]: value
                      };
                  }
              }
          }
          return updated;
      });
  }, []);

  const toggleComplete = useCallback((exIdx: number, setIdx: number) => {
      setWorkout(prev => {
          const updated = { ...prev };
          updated.exercises = [...updated.exercises];
          updated.exercises[exIdx] = { ...updated.exercises[exIdx] };
          updated.exercises[exIdx].sets = [...updated.exercises[exIdx].sets];

          const set = updated.exercises[exIdx].sets[setIdx];
          
          // Strict validation: Weight AND Reps required to mark as complete
          const isWeightValid = set.weight !== '' && set.weight !== undefined && set.weight !== null;
          const isRepsValid = set.reps !== '' && set.reps !== undefined && set.reps !== null;

          if (!set.completed && (!isWeightValid || !isRepsValid)) {
              return prev; // Block action if invalid
          }

          updated.exercises[exIdx].sets[setIdx] = { ...set, completed: !set.completed };
          return updated;
      });
  }, []);

  const changeSetType = useCallback((exIdx: number, setIdx: number) => {
      const types: WorkoutSet['type'][] = ['normal', 'warmup', 'failure', 'drop'];
      setWorkout(prev => {
          const updated = { ...prev };
          updated.exercises = [...updated.exercises];
          updated.exercises[exIdx] = { ...updated.exercises[exIdx] };
          updated.exercises[exIdx].sets = [...updated.exercises[exIdx].sets];
          
          const currentType = updated.exercises[exIdx].sets[setIdx].type;
          const nextType = types[(types.indexOf(currentType) + 1) % types.length];
          updated.exercises[exIdx].sets[setIdx] = { ...updated.exercises[exIdx].sets[setIdx], type: nextType };
          
          return updated;
      });
  }, []);

  // --- FINISH LOGIC WITH STRICT VALIDATION ---
  const handleFinishRequest = () => {
    const hasValidData = workout.exercises.some(ex => 
        ex.sets.some(s => s.completed && (parseFloat(s.reps.toString()) > 0))
    );

    if (!hasValidData && !workout.isSideQuest) {
        setShowEmptyWarning(true);
        return;
    }

    if (!workout.isSideQuest && elapsedSeconds < 120 && !isEditingPast) {
        setManualDuration(Math.ceil(elapsedSeconds / 60).toString());
        setShowDurationWarning(true);
        return;
    }
    
    setShowFinishModal(true);
  };

  const updateDurationAndProceed = () => {
      const mins = parseFloat(manualDuration);
      if (!isNaN(mins) && mins > 0) {
          setElapsedSeconds(Math.floor(mins * 60));
          setShowDurationWarning(false);
          setShowFinishModal(true);
      }
  };

  const finishWorkout = () => {
    let totalVol = 0;
    workout.exercises.forEach(ex => {
        ex.sets.forEach(s => {
            if(s.completed) {
                const w = parseFloat(s.weight.toString()) || 0;
                const r = parseFloat(s.reps.toString()) || 0;
                totalVol += w * r;
            }
        });
    });

    const finalWorkout: WorkoutSession = {
        ...workout,
        endTime: isEditingPast ? workout.endTime : Date.now(),
        volume: totalVol,
        durationSeconds: elapsedSeconds,
        energyLevel: energyLevel,
        postWorkoutAction: proteinIntake ? `Protein: ${proteinIntake}g` : undefined
    };

    if (proteinIntake) {
        const grams = parseFloat(proteinIntake);
        if (grams > 0) {
            const dateKey = getLocalDateKey(new Date(finalWorkout.startTime));
            addNutritionEntry(dateKey, {
                id: Date.now().toString(),
                name: 'Post-Workout',
                protein: grams,
                calories: grams * 4,
                timestamp: Date.now()
            });
        }
    }

    saveWorkout(finalWorkout);

    if (isEditingPast) {
        onFinish(); 
        return;
    }

    const results = processWorkoutGamification(finalWorkout);
    
    if (results.leveledUp || results.unlockedAchievements.length > 0) {
        setLevelUpData(results);
        setShowLevelUp(true);
        setShowFinishModal(false);
    } else {
        onFinish();
    }
  };

  const getExerciseName = (id: string) => {
      const def = getExercises().find(e => e.id === id);
      return def ? def.name : 'Unknown Exercise';
  };

  const getExerciseDef = (id: string) => {
      return getExercises().find(e => e.id === id);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-white animate-in fade-in duration-300">
      
      {/* 1. TOP BAR */}
      <div className="flex flex-col bg-zinc-900 border-b border-zinc-800 sticky top-0 z-20">
          <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                  <button onClick={onCancel} className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors">
                      <X className="w-6 h-6" />
                  </button>
                  <div>
                      <h2 className="font-black italic text-xl leading-none tracking-tighter max-w-[140px] truncate">{workout.name}</h2>
                      <div className={`flex items-center gap-2 mt-1 rounded px-2 py-0.5 w-fit transition-colors ${isPaused ? 'bg-amber-900/20' : 'bg-blue-900/20'}`}>
                          <div className={`flex items-center gap-1 text-sm font-mono ${isPaused ? 'text-amber-500' : 'text-blue-400'}`}>
                              <Clock className="w-3.5 h-3.5" />
                              <span>{formatTime(elapsedSeconds)}</span>
                          </div>
                      </div>
                  </div>
              </div>
              
              <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsPaused(!isPaused)}
                    className={`p-3 rounded-full transition-colors ${isPaused ? 'bg-amber-600 text-white hover:bg-amber-500' : 'bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700'}`}
                  >
                      {isPaused ? <Play className="w-5 h-5 fill-current" /> : <Pause className="w-5 h-5 fill-current" />}
                  </button>

                  <button 
                    onClick={() => setShowTimeTools(true)}
                    className="p-3 bg-zinc-800 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
                  >
                      <Timer className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={handleFinishRequest}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full text-xs uppercase tracking-wide transition-all shadow-lg shadow-blue-900/20"
                  >
                      {isEditingPast ? 'SAVE' : 'FINISH'}
                  </button>
              </div>
          </div>
          
          {/* Live Stats Header */}
          <div className="grid grid-cols-3 divide-x divide-zinc-800 border-t border-zinc-800 bg-zinc-900/50 backdrop-blur-sm">
             <div className="py-2 text-center">
                 <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Volume</div>
                 <div className="text-sm font-bold text-white">{sessionStats.vol.toLocaleString()}</div>
             </div>
             <div className="py-2 text-center">
                 <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Sets</div>
                 <div className="text-sm font-bold text-white">{sessionStats.sets}</div>
             </div>
             <div className="py-2 text-center">
                 <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Reps</div>
                 <div className="text-sm font-bold text-white">{sessionStats.reps}</div>
             </div>
          </div>
      </div>
      
      {isEditingPast && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 p-2 text-center text-amber-500 text-xs font-bold uppercase tracking-widest">
              Editing Logged Session
          </div>
      )}

      {/* 2. EXERCISE LIST */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-32">
          {workout.exercises.map((ex, exIdx) => (
              <ExerciseItem 
                  key={ex.id}
                  ex={ex}
                  exIdx={exIdx}
                  getExerciseName={getExerciseName}
                  getExerciseDef={getExerciseDef}
                  onViewExercise={setViewExercise}
                  onMenuOpen={setActiveMenuExerciseId}
                  activeMenuId={activeMenuExerciseId}
                  onAddSet={addSet}
                  onRemoveSet={removeSet}
                  onUpdateSet={updateSet}
                  onToggleComplete={toggleComplete}
                  onChangeSetType={changeSetType}
                  onReplace={(idx: number) => {
                      setReplaceIndex(idx);
                      setShowAddExercise(true);
                      setActiveMenuExerciseId(null);
                  }}
                  onReorder={() => {
                      setShowReorderModal(true);
                      setActiveMenuExerciseId(null);
                  }}
                  onRemoveExercise={removeExercise}
              />
          ))}

          <button 
            onClick={() => setShowAddExercise(true)}
            className="w-full py-5 rounded-2xl border-2 border-dashed border-zinc-800 text-zinc-500 font-bold hover:text-white hover:border-zinc-600 hover:bg-zinc-900 transition-all flex items-center justify-center gap-2 mt-4 uppercase tracking-widest text-sm"
          >
              <Plus className="w-5 h-5" /> Add Exercise
          </button>
      </div>

      {/* MODALS */}
      
      {showAddExercise && (
          <ExerciseList 
            onSelect={addExercise}
            onClose={() => {
                setShowAddExercise(false);
                setReplaceIndex(null);
            }}
          />
      )}

      {showTimeTools && (
          <TimeToolsModal onClose={() => setShowTimeTools(false)} />
      )}

      {viewExercise && (
          <ExercisePreviewModal 
            ex={viewExercise}
            onClose={() => setViewExercise(null)}
          />
      )}
      
      {showReorderModal && (
          <ReorderModal 
             exercises={workout.exercises}
             onClose={() => setShowReorderModal(false)}
             onSave={handleReorder}
             getExerciseName={getExerciseName}
          />
      )}

      {/* EMPTY WORKOUT WARNING MODAL */}
      {showEmptyWarning && (
          <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl p-6 relative animate-in zoom-in-95">
                  <div className="flex flex-col items-center text-center mb-6">
                      <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center text-red-500 mb-4 border border-red-500/20">
                          <AlertCircle className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-black italic text-white tracking-tighter">EMPTY WORKOUT</h3>
                      <p className="text-zinc-400 text-sm mt-2 font-medium">
                          You haven't logged any valid sets! Complete at least one set with reps to finish.
                      </p>
                  </div>
                  <button 
                    onClick={() => setShowEmptyWarning(false)}
                    className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors"
                  >
                      Go Back
                  </button>
              </div>
          </div>
      )}

      {/* UNNATURAL DURATION WARNING MODAL */}
      {showDurationWarning && (
          <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl p-6 relative animate-in zoom-in-95">
                  <div className="flex flex-col items-center text-center mb-6">
                      <div className="w-16 h-16 bg-amber-900/20 rounded-full flex items-center justify-center text-amber-500 mb-4 border border-amber-500/20">
                          <AlertTriangle className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-black italic text-white tracking-tighter">UNNATURAL DURATION</h3>
                      <p className="text-zinc-400 text-sm mt-2 font-medium">
                          You are trying to finish a workout in less than 2 minutes. Did you forget to log the time?
                      </p>
                  </div>

                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 mb-6">
                       <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block text-left">Correct Duration (Minutes)</label>
                       <input 
                          type="number"
                          value={manualDuration}
                          onChange={e => setManualDuration(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-white font-bold text-lg text-center outline-none focus:border-blue-500"
                          autoFocus
                       />
                  </div>

                  <div className="flex gap-3">
                      <button 
                        onClick={() => setShowDurationWarning(false)}
                        className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl transition-colors"
                      >
                          Cancel
                      </button>
                      <button 
                        onClick={updateDurationAndProceed}
                        disabled={!manualDuration || parseInt(manualDuration) <= 0}
                        className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          Update & Finish
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* FINISH WORKOUT MODAL */}
      {showFinishModal && (
          <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-zinc-900 w-full max-w-sm rounded-t-3xl sm:rounded-3xl border border-zinc-800 shadow-2xl p-6 animate-in slide-in-from-bottom-10" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-black italic text-white tracking-tighter">FINISH STRONG</h3>
                      <button onClick={() => setShowFinishModal(false)} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white">
                          <X className="w-5 h-5" />
                      </button>
                  </div>

                  {/* Energy Selector */}
                  <div className="space-y-3 mb-6">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest block">How's your energy?</label>
                      <div className="flex gap-2">
                          <button onClick={() => setEnergyLevel('low')} className={`flex-1 py-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${energyLevel === 'low' ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-zinc-950 border-zinc-800 text-zinc-500'}`}>
                              <BatteryWarning className="w-6 h-6" />
                              <span className="text-xs font-bold uppercase">Low</span>
                          </button>
                          <button onClick={() => setEnergyLevel('normal')} className={`flex-1 py-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${energyLevel === 'normal' ? 'bg-blue-500/10 border-blue-500 text-blue-500' : 'bg-zinc-950 border-zinc-800 text-zinc-500'}`}>
                              <Battery className="w-6 h-6" />
                              <span className="text-xs font-bold uppercase">Good</span>
                          </button>
                          <button onClick={() => setEnergyLevel('high')} className={`flex-1 py-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${energyLevel === 'high' ? 'bg-purple-500/10 border-purple-500 text-purple-500' : 'bg-zinc-950 border-zinc-800 text-zinc-500'}`}>
                              <BatteryCharging className="w-6 h-6" />
                              <span className="text-xs font-bold uppercase">Pumped</span>
                          </button>
                      </div>
                  </div>

                  {/* Post Workout Protein Input (NEW) */}
                  <div className="space-y-3 mb-8">
                       <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest block flex items-center gap-2">
                           <Utensils className="w-4 h-4" /> Post-Workout Protein
                       </label>
                       <div className="relative">
                           <input 
                               type="number"
                               value={proteinIntake}
                               onChange={e => setProteinIntake(e.target.value)}
                               placeholder="0"
                               className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-white font-bold text-xl focus:border-blue-500 outline-none pr-12"
                           />
                           <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 text-base font-bold">g</span>
                       </div>
                       
                       {/* Quick Chips */}
                       <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                           {proteinPresets.map(preset => (
                               <button 
                                  key={preset.id}
                                  onClick={() => {
                                      const current = parseFloat(proteinIntake) || 0;
                                      setProteinIntake((current + preset.protein).toString());
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 transition-colors flex-shrink-0"
                               >
                                   <span className="text-lg">{preset.icon}</span>
                                   <span className="text-[10px] font-bold text-zinc-300 uppercase">{preset.name}</span>
                                   <span className="text-[10px] font-bold text-blue-500">+{preset.protein}g</span>
                               </button>
                           ))}
                       </div>

                       <p className="text-[10px] text-zinc-500">
                           This will be automatically logged to your nutrition tracker.
                       </p>
                  </div>

                  <button 
                      onClick={finishWorkout}
                      className="w-full py-4 bg-white hover:bg-zinc-200 text-black font-black rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
                  >
                      {isEditingPast ? 'UPDATE LOG' : 'COMPLETE SESSION'} <Check className="w-6 h-6 stroke-[3]" />
                  </button>
              </div>
          </div>
      )}

      {/* Level Up Modal (Gamification) */}
      {showLevelUp && levelUpData && (
          <LevelUpModal 
            xpEarned={levelUpData.xpEarned}
            leveledUp={levelUpData.leveledUp}
            newLevel={levelUpData.newLevel}
            achievements={levelUpData.unlockedAchievements}
            onClose={() => {
                setShowLevelUp(false);
                onFinish();
            }}
          />
      )}

    </div>
  );
};

export default WorkoutSessionView;
