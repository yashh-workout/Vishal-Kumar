
import React, { useState, useEffect } from 'react';
import { ChevronLeft, Plus, Save, Trash2, GripVertical, Check, Info, AlertCircle, X } from 'lucide-react';
import { Exercise, Routine, MuscleGroup } from '../types';
import { getExercises, saveRoutine, getRoutines } from '../services/storage';
import { ROUTINE_COLORS } from '../constants';
import ExerciseList from './ExerciseList';
import ConfirmationModal from './ConfirmationModal';
import ExercisePreviewModal from './ExercisePreviewModal';

interface RoutineCreatorProps {
  onClose: () => void;
  onSave: () => void;
  initialRoutine?: Routine | null;
}

const RoutineCreator: React.FC<RoutineCreatorProps> = ({ onClose, onSave, initialRoutine }) => {
  const [name, setName] = useState(initialRoutine?.name || '');
  const [exercises, setExercises] = useState<Routine['exercises']>(initialRoutine?.exercises || []);
  const [showExerciseList, setShowExerciseList] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>(initialRoutine?.color || ROUTINE_COLORS[0].hex);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Exercise Preview
  const [viewExercise, setViewExercise] = useState<Exercise | null>(null);

  // Confirmation State
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  useEffect(() => {
    setAllExercises(getExercises());
  }, []);

  // Clear error when user types or changes things
  useEffect(() => {
    if (error) setError(null);
  }, [name, exercises, selectedColor]);

  const handleAddExercise = (exercise: Exercise) => {
    setExercises([...exercises, { 
        exerciseId: exercise.id, 
        targetSets: 3, 
        targetReps: '10', 
        targetWeight: '',
        targetRestSeconds: 90 
    }]);
    setShowExerciseList(false);
  };

  const removeExercise = (index: number) => {
    const updated = [...exercises];
    updated.splice(index, 1);
    setExercises(updated);
  };

  const updateExercise = (index: number, field: keyof typeof exercises[0], value: any) => {
    const updated = [...exercises];
    updated[index] = { ...updated[index], [field]: value };
    setExercises(updated);
  };

  const handleSave = () => {
    setError(null);

    if (!name.trim()) {
      setError("Please give your routine a name.");
      return;
    }
    if (exercises.length === 0) {
      setError("A routine must have at least one exercise.");
      return;
    }

    // Strict Validation
    for (const ex of exercises) {
        if (!ex.targetSets || ex.targetSets < 1) {
            setError(`Please set at least 1 set for ${getExerciseName(ex.exerciseId)}.`);
            return;
        }
        if (!ex.targetReps || ex.targetReps.trim() === '') {
            setError(`Please specify target reps for ${getExerciseName(ex.exerciseId)}.`);
            return;
        }
    }

    const routine: Routine = {
      id: initialRoutine?.id || Date.now().toString(),
      name,
      color: selectedColor,
      exercises
    };
    
    saveRoutine(routine);
    onSave();
  };

  const getExerciseName = (id: string) => {
    return allExercises.find(e => e.id === id)?.name || "Unknown Exercise";
  };

  const hasChanges = () => {
      if (initialRoutine) {
          return JSON.stringify(initialRoutine.exercises) !== JSON.stringify(exercises) 
              || initialRoutine.name !== name
              || initialRoutine.color !== selectedColor;
      }
      return name !== '' || exercises.length > 0;
  };

  const handleClose = () => {
      if (hasChanges()) {
          setShowDiscardConfirm(true);
      } else {
          onClose();
      }
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col animate-in slide-in-from-bottom-10 duration-300">
      
      {/* Header */}
      <div className="px-4 py-4 bg-zinc-900/90 backdrop-blur-xl border-b border-zinc-800 flex items-center justify-between sticky top-0 z-20">
        <button 
          onClick={handleClose} 
          className="flex items-center gap-1 pl-2 pr-3 py-1.5 bg-zinc-800/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-all border border-zinc-700/50 backdrop-blur-md group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-xs font-bold uppercase tracking-wider">Back</span>
        </button>
        <h2 className="text-xl font-black italic text-white tracking-tighter">{initialRoutine ? 'EDIT ROUTINE' : 'NEW ROUTINE'}</h2>
        <button 
            onClick={handleSave}
            className="flex items-center gap-1 pl-3 pr-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-full text-white font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
        >
            <Save className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider">Save</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-32">
        
        {/* Error Banner */}
        {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-3 animate-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                    <h4 className="text-sm font-bold text-white mb-0.5">Cannot Save Routine</h4>
                    <p className="text-xs text-red-300">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="text-red-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
        )}

        {/* Routine Name */}
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1">Routine Name</label>
            <input 
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-white font-bold text-lg focus:border-blue-500 outline-none placeholder-zinc-700 transition-colors"
            placeholder="e.g. Chest & Triceps Destroyer"
            autoFocus
            />
        </div>

        {/* Color Picker */}
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1">Routine Vibe</label>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {ROUTINE_COLORS.map(c => (
                    <button
                        key={c.hex}
                        onClick={() => setSelectedColor(c.hex)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${selectedColor === c.hex ? 'ring-2 ring-white scale-110' : 'opacity-50 hover:opacity-100'}`}
                        style={{ backgroundColor: c.hex }}
                    >
                        {selectedColor === c.hex && <Check className="w-5 h-5 text-white drop-shadow-md" />}
                    </button>
                ))}
            </div>
        </div>

        {/* Exercises List */}
        <div className="space-y-3">
             <div className="flex items-center justify-between pl-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Exercises</label>
                <span className="text-[10px] font-bold text-zinc-600">{exercises.length} added</span>
             </div>
             
             {exercises.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-zinc-800 rounded-2xl">
                    <p className="text-zinc-500 text-sm font-medium mb-4">No exercises added yet.</p>
                    <button 
                        onClick={() => setShowExerciseList(true)}
                        className="text-blue-500 font-bold text-xs uppercase tracking-widest hover:text-blue-400"
                    >
                        + Add First Exercise
                    </button>
                </div>
             ) : (
                 exercises.map((ex, idx) => (
                    <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 relative group">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-zinc-800 rounded-lg text-zinc-400 cursor-grab active:cursor-grabbing">
                                    <GripVertical className="w-4 h-4" />
                                </div>
                                <button 
                                    onClick={() => {
                                        const def = allExercises.find(e => e.id === ex.exerciseId);
                                        if(def) setViewExercise(def);
                                    }}
                                    className="flex items-center gap-2 group/title"
                                >
                                    <h4 className="font-bold text-white text-sm group-hover/title:text-blue-400 transition-colors">
                                        {getExerciseName(ex.exerciseId)}
                                    </h4>
                                    <Info className="w-3 h-3 text-zinc-600 group-hover/title:text-blue-400" />
                                </button>
                            </div>
                            <button onClick={() => removeExercise(idx)} className="text-zinc-600 hover:text-red-500 transition-colors p-1">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="grid grid-cols-4 gap-3">
                            <div>
                                <label className="text-[9px] font-bold text-zinc-500 uppercase block mb-1">Sets</label>
                                <input 
                                    type="number" 
                                    value={ex.targetSets}
                                    onChange={e => updateExercise(idx, 'targetSets', parseInt(e.target.value) || 0)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-center text-white font-bold text-sm focus:border-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-bold text-zinc-500 uppercase block mb-1">Reps</label>
                                <input 
                                    type="text" 
                                    value={ex.targetReps}
                                    onChange={e => updateExercise(idx, 'targetReps', e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-center text-white font-bold text-sm focus:border-blue-500 outline-none"
                                    placeholder="e.g. 8-12"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-bold text-zinc-500 uppercase block mb-1">Kg</label>
                                <input 
                                    type="number" 
                                    value={ex.targetWeight || ''}
                                    onChange={e => updateExercise(idx, 'targetWeight', e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-center text-white font-bold text-sm focus:border-blue-500 outline-none"
                                    placeholder="-"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-bold text-zinc-500 uppercase block mb-1">Rest (s)</label>
                                <input 
                                    type="number" 
                                    value={ex.targetRestSeconds}
                                    onChange={e => updateExercise(idx, 'targetRestSeconds', parseInt(e.target.value) || 0)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-center text-white font-bold text-sm focus:border-blue-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>
                 ))
             )}
        </div>

        <button 
          onClick={() => setShowExerciseList(true)}
          className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-2xl border border-zinc-700 border-dashed flex items-center justify-center gap-2 transition-all hover:text-white"
        >
          <Plus className="w-5 h-5" />
          <span>ADD EXERCISE</span>
        </button>

      </div>

      {showExerciseList && (
        <ExerciseList 
            onSelect={handleAddExercise} 
            onClose={() => setShowExerciseList(false)} 
        />
      )}

      {viewExercise && (
        <ExercisePreviewModal 
            ex={viewExercise}
            onClose={() => setViewExercise(null)}
        />
      )}

      <ConfirmationModal 
         isOpen={showDiscardConfirm}
         title="Discard Changes?"
         description="You have unsaved changes. Are you sure you want to exit?"
         onConfirm={onClose}
         onCancel={() => setShowDiscardConfirm(false)}
         confirmText="Discard"
         isDestructive={true}
      />
    </div>
  );
};

export default RoutineCreator;
