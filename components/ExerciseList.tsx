
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Plus, Play, ChevronLeft, Dumbbell, Video, ChevronDown, Check } from 'lucide-react';
import { Exercise, MuscleGroup } from '../types';
import { getExercises, saveExercise } from '../services/storage';
import ExercisePreviewModal from './ExercisePreviewModal';

interface ExerciseListProps {
  onSelect: (exercise: Exercise) => void;
  onClose: () => void;
}

const EQUIPMENT_OPTIONS = [
    'All Equipment', 'None', 'Barbell', 'Dumbbell', 'Kettlebell', 
    'Machine', 'Plate', 'Resistance Band', 'Suspension', 'Other'
];

const MUSCLE_OPTIONS = [
    'All Muscles', 'Abdominals', 'Shoulders', 'Biceps', 'Triceps', 
    'Forearms', 'Quadriceps', 'Hamstrings', 'Calves', 'Glutes', 
    'Abductors', 'Adductors', 'Lats', 'Upper Back', 'Traps', 
    'Lower Back', 'Chest', 'Cardio', 'Neck', 'Full Body'
];

// Optimized Row Component
const ExerciseRow = React.memo(({ ex, onSelect, onPreview }: { ex: Exercise, onSelect: (e: Exercise) => void, onPreview: (e: Exercise) => void }) => {
    const isVideo = ex.gifUrl?.endsWith('.mp4');
    
    return (
        <div
            onClick={() => onPreview(ex)}
            className="group w-full flex items-center justify-between p-3 bg-zinc-900/50 border border-zinc-800/50 rounded-2xl hover:bg-zinc-900 hover:border-zinc-700 transition-all cursor-pointer relative overflow-hidden"
        >
            <div className="flex items-center gap-4 relative z-10">
                {/* Thumbnail Placeholder */}
                <div className="w-14 h-14 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-600 group-hover:text-blue-500 group-hover:bg-blue-900/10 transition-colors flex-shrink-0 relative overflow-hidden border border-zinc-700/50">
                    {ex.gifUrl ? (
                        <>
                            {isVideo ? (
                                <video 
                                    src={ex.gifUrl} 
                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                                    muted 
                                    loop 
                                    playsInline
                                    onMouseOver={event => {
                                        const p = event.currentTarget.play();
                                        if(p !== undefined) p.catch(() => {});
                                    }}
                                    onMouseOut={event => {
                                        event.currentTarget.pause();
                                        event.currentTarget.currentTime = 0;
                                    }}
                                />
                            ) : (
                                <img src={ex.gifUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" loading="lazy" />
                            )}
                            
                            {/* Video Indicator */}
                            <div className="absolute bottom-1 right-1 bg-black/50 rounded px-1 py-0.5 backdrop-blur-sm">
                                {isVideo ? <Video className="w-2.5 h-2.5 text-white" /> : <Play className="w-2.5 h-2.5 text-white" fill="currentColor" />}
                            </div>
                        </>
                    ) : (
                        <>
                            <Dumbbell className="w-6 h-6" />
                            <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Play className="w-4 h-4 text-blue-400 fill-current" />
                            </div>
                        </>
                    )}
                </div>
                
                <div className="flex flex-col items-start">
                    <div className="font-bold text-zinc-200 text-sm group-hover:text-white transition-colors text-left leading-tight">{ex.name}</div>
                    <div className="flex items-center gap-1 mt-1">
                        <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider bg-zinc-800/50 px-2 py-0.5 rounded-md inline-block">
                            {ex.muscleGroup}
                        </div>
                        {ex.secondaryMuscles && ex.secondaryMuscles.length > 0 && (
                            <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider bg-zinc-800/30 px-2 py-0.5 rounded-md inline-block">
                                + {ex.secondaryMuscles.length} more
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3 relative z-10">
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        onSelect(ex);
                    }}
                    className="w-10 h-10 rounded-full border border-zinc-700 bg-zinc-800 flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-lg active:scale-90"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>
            
            {/* Subtle Gradient BG on Hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </div>
    );
});

const ExerciseList: React.FC<ExerciseListProps> = ({ onSelect, onClose }) => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseMuscle, setNewExerciseMuscle] = useState<MuscleGroup>(MuscleGroup.CHEST);
  
  // Filter States
  const [selectedMuscle, setSelectedMuscle] = useState('All Muscles');
  const [selectedEquipment, setSelectedEquipment] = useState('All Equipment');
  const [openDropdown, setOpenDropdown] = useState<'muscle' | 'equipment' | null>(null);

  // Preview Modal State
  const [previewExercise, setPreviewExercise] = useState<Exercise | null>(null);

  useEffect(() => {
    setExercises(getExercises());
  }, []);

  const handleCreate = () => {
    if (!newExerciseName.trim()) return;
    const newEx: Exercise = {
      id: Date.now().toString(),
      name: newExerciseName,
      muscleGroup: newExerciseMuscle
    };
    saveExercise(newEx);
    setExercises(getExercises());
    setIsCreating(false);
    setNewExerciseName('');
    // Automatically select the newly created exercise
    onSelect(newEx);
  };

  // --- SMART FILTER LOGIC (MEMOIZED) ---
  const filtered = useMemo(() => {
      return exercises.filter(ex => {
        const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
        
        // 1. Equipment Filter Map
        let matchesEquipment = true;
        if (selectedEquipment !== 'All Equipment') {
            const eq = ex.equipment || 'Other';
            if (selectedEquipment === 'None') matchesEquipment = eq === 'Bodyweight';
            else if (selectedEquipment === 'Resistance Band') matchesEquipment = eq === 'Band';
            else if (selectedEquipment === 'Suspension') matchesEquipment = eq === 'TRX';
            else if (selectedEquipment === 'Other') matchesEquipment = ['Other', 'Rope', 'Box', 'Sled', 'Wheel', 'Ball'].includes(eq);
            else matchesEquipment = eq === selectedEquipment;
        }

        // 2. Muscle Filter Map (Smart Keyword Match)
        let matchesMuscle = true;
        if (selectedMuscle !== 'All Muscles') {
            const name = ex.name.toLowerCase();
            const mg = ex.muscleGroup;

            switch (selectedMuscle) {
                case 'Abdominals': matchesMuscle = mg === MuscleGroup.CORE; break;
                case 'Shoulders': matchesMuscle = mg === MuscleGroup.SHOULDERS; break;
                case 'Chest': matchesMuscle = mg === MuscleGroup.CHEST; break;
                case 'Lats': matchesMuscle = mg === MuscleGroup.LATS; break;
                case 'Upper Back': matchesMuscle = mg === MuscleGroup.UPPER_BACK; break;
                case 'Traps': matchesMuscle = mg === MuscleGroup.TRAPS; break;
                case 'Lower Back': matchesMuscle = mg === MuscleGroup.LOWER_BACK; break;
                case 'Cardio': matchesMuscle = mg === MuscleGroup.CARDIO; break;
                
                // Sub-groups using keyword logic since DB uses broad categories
                case 'Biceps': matchesMuscle = mg === MuscleGroup.ARMS && (name.includes('curl') || name.includes('bicep')); break;
                case 'Triceps': matchesMuscle = mg === MuscleGroup.ARMS && (name.includes('extension') || name.includes('pushdown') || name.includes('skull') || name.includes('press') || name.includes('kickback') || name.includes('dip')); break;
                case 'Forearms': matchesMuscle = mg === MuscleGroup.ARMS && (name.includes('wrist') || name.includes('roller')); break;
                
                case 'Quadriceps': matchesMuscle = mg === MuscleGroup.LEGS && (name.includes('squat') || name.includes('press') || name.includes('extension') || name.includes('lunge') || name.includes('step')); break;
                case 'Hamstrings': matchesMuscle = mg === MuscleGroup.LEGS && (name.includes('curl') || name.includes('rdl') || name.includes('deadlift') || name.includes('good morning') || name.includes('glute ham')); break;
                case 'Glutes': matchesMuscle = mg === MuscleGroup.LEGS && (name.includes('thrust') || name.includes('bridge') || name.includes('kickback') || name.includes('pull through') || name.includes('frog')); break;
                case 'Calves': matchesMuscle = mg === MuscleGroup.LEGS && (name.includes('calf') || name.includes('raise')); break;
                case 'Abductors': matchesMuscle = mg === MuscleGroup.LEGS && (name.includes('abduct') || name.includes('band walk')); break;
                case 'Adductors': matchesMuscle = mg === MuscleGroup.LEGS && (name.includes('adduct')); break;
                
                case 'Neck': matchesMuscle = mg === MuscleGroup.OTHER && name.includes('neck'); break;
                case 'Full Body': matchesMuscle = mg === MuscleGroup.OTHER && !name.includes('neck'); break;
                
                default: matchesMuscle = mg === selectedMuscle; // Fallback
            }
        }

        return matchesSearch && matchesEquipment && matchesMuscle;
      }).sort((a,b) => a.name.localeCompare(b.name));
  }, [exercises, search, selectedEquipment, selectedMuscle]);

  return (
    <div className="fixed inset-0 z-[60] bg-zinc-950 flex flex-col animate-in fade-in duration-200">
      
      {previewExercise && (
        <ExercisePreviewModal 
          ex={previewExercise} 
          onClose={() => setPreviewExercise(null)} 
          onAdd={() => {
            onSelect(previewExercise);
            setPreviewExercise(null);
          }}
        />
      )}

      {/* Header */}
      <div className="px-4 py-4 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between z-10 sticky top-0">
        <button 
          onClick={onClose} 
          className="flex items-center gap-1 pl-2 pr-3 py-1.5 bg-zinc-800/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-all border border-zinc-700/50 backdrop-blur-md group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-xs font-bold uppercase tracking-wider">Back</span>
        </button>
        <h2 className="text-xl font-black italic tracking-tighter text-white">LIBRARY</h2>
        <div className="w-16"></div> {/* Spacer */}
      </div>

      {/* Search & Filters */}
      <div className="p-4 space-y-4 bg-zinc-950 sticky top-[73px] z-30 border-b border-zinc-900">
        
        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search exercises..."
            className="w-full bg-zinc-900 border border-zinc-800 text-white pl-12 pr-4 py-3.5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-500 transition-all placeholder-zinc-600 font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        
        {/* Expandable Dropdowns Row */}
        <div className="flex gap-3 relative">
            
            {/* Equipment Dropdown */}
            <div className="flex-1 relative">
                <button 
                    onClick={() => setOpenDropdown(openDropdown === 'equipment' ? null : 'equipment')}
                    className={`w-full py-3 px-4 rounded-xl flex items-center justify-between text-xs font-bold uppercase tracking-wider border transition-all ${openDropdown === 'equipment' ? 'bg-zinc-800 border-blue-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                >
                    <span className="truncate">{selectedEquipment}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openDropdown === 'equipment' ? 'rotate-180 text-blue-500' : ''}`} />
                </button>

                {openDropdown === 'equipment' && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)}></div>
                        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto custom-scrollbar p-1 ring-1 ring-black/50">
                            {EQUIPMENT_OPTIONS.map(eq => (
                                <button
                                    key={eq}
                                    onClick={() => { setSelectedEquipment(eq); setOpenDropdown(null); }}
                                    className={`w-full text-left px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-between transition-colors ${selectedEquipment === eq ? 'bg-blue-600/10 text-blue-500' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
                                >
                                    {eq}
                                    {selectedEquipment === eq && <Check className="w-3 h-3" />}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Muscle Dropdown */}
            <div className="flex-1 relative">
                <button 
                    onClick={() => setOpenDropdown(openDropdown === 'muscle' ? null : 'muscle')}
                    className={`w-full py-3 px-4 rounded-xl flex items-center justify-between text-xs font-bold uppercase tracking-wider border transition-all ${openDropdown === 'muscle' ? 'bg-zinc-800 border-blue-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                >
                    <span className="truncate">{selectedMuscle}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openDropdown === 'muscle' ? 'rotate-180 text-blue-500' : ''}`} />
                </button>

                {openDropdown === 'muscle' && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)}></div>
                        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto custom-scrollbar p-1 ring-1 ring-black/50">
                            {MUSCLE_OPTIONS.map(m => (
                                <button
                                    key={m}
                                    onClick={() => { setSelectedMuscle(m); setOpenDropdown(null); }}
                                    className={`w-full text-left px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-between transition-colors ${selectedMuscle === m ? 'bg-blue-600/10 text-blue-500' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
                                >
                                    {m}
                                    {selectedMuscle === m && <Check className="w-3 h-3" />}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>

        </div>
      </div>

      {/* Create New Exercise Form */}
      {isCreating ? (
        <div className="mx-4 mt-4 p-5 bg-zinc-900 rounded-2xl border border-zinc-800 space-y-4 shadow-xl">
          <h3 className="font-bold text-white flex items-center gap-2 text-lg">
            <div className="p-1.5 bg-blue-500/20 rounded-lg"><Plus className="w-4 h-4 text-blue-500" /></div>
            Create Exercise
          </h3>
          <div className="space-y-3">
             <input 
              className="w-full bg-zinc-950 border border-zinc-700 p-4 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors" 
              placeholder="Exercise Name (e.g. Bulgarian Split Squat)"
              value={newExerciseName}
              onChange={e => setNewExerciseName(e.target.value)}
            />
            <select 
              className="w-full bg-zinc-950 border border-zinc-700 p-4 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
              value={newExerciseMuscle}
              onChange={(e) => setNewExerciseMuscle(e.target.value as MuscleGroup)}
            >
              {Object.values(MuscleGroup).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleCreate} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold transition-transform active:scale-[0.98]">Create & Add</button>
            <button onClick={() => setIsCreating(false)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 py-3.5 rounded-xl font-bold transition-colors">Cancel</button>
          </div>
        </div>
      ) : (
        <button 
          onClick={() => setIsCreating(true)}
          className="mx-4 mt-2 mb-2 flex items-center justify-center gap-2 p-3 bg-zinc-900/30 hover:bg-zinc-900 rounded-xl text-blue-500 font-bold text-xs uppercase tracking-widest border border-dashed border-zinc-800 hover:border-blue-500/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom Exercise</span>
        </button>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 pt-2 space-y-3 pb-32">
        {filtered.map(ex => (
            <ExerciseRow 
                key={ex.id} 
                ex={ex} 
                onSelect={onSelect} 
                onPreview={setPreviewExercise} 
            />
        ))}
        
        {filtered.length === 0 && (
            <div className="text-center py-12 text-zinc-500">
                <p>No exercises found.</p>
                <button onClick={() => setIsCreating(true)} className="text-blue-500 text-sm font-bold mt-2">Create "{search}"?</button>
            </div>
        )}
      </div>
    </div>
  );
};

export default ExerciseList;
