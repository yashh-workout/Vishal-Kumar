
import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowRight, Zap, Dumbbell, Clock, Brain, Flame, Target, ChevronLeft, Check, Crown, ShieldAlert, Activity, Trophy, ChevronRight, Save, X, Play } from 'lucide-react';
import { generateWorkoutPlan } from '../services/gemini';
import { WorkoutSession, WorkoutExercise, MuscleGroup, AIGeneratedRoutine, Routine } from '../types';
import { getExercises, saveExercise, saveRoutine } from '../services/storage';

interface AIGeneratorProps {
  onWorkoutGenerated: (workout: WorkoutSession) => void;
  onRoutineSaved?: () => void;
}

// --- CONFIGURATION OPTIONS ---
const PERSONAS = [
    { id: 'scientist', name: 'The Scientist', desc: 'Optimal hypertrophy & biomechanics.', icon: <Brain className="w-5 h-5" />, color: 'from-blue-500 to-cyan-500' },
    { id: 'sergeant', name: 'Drill Sergeant', desc: 'High intensity. No excuses.', icon: <Flame className="w-5 h-5" />, color: 'from-red-500 to-orange-500' },
    { id: 'athlete', name: 'Pro Athlete', desc: 'Performance & explosiveness.', icon: <Trophy className="w-5 h-5" />, color: 'from-emerald-500 to-green-500' },
    { id: 'monk', name: 'The Stoic', desc: 'Mind-muscle connection focus.', icon: <Activity className="w-5 h-5" />, color: 'from-violet-500 to-purple-500' }
];

const FOCUS_AREAS = [
    { id: 'Full Body', label: 'Full Body' },
    { id: 'Upper Body', label: 'Upper Body' },
    { id: 'Lower Body', label: 'Lower Body' },
    { id: 'Push', label: 'Push (Chest/Tri)' },
    { id: 'Pull', label: 'Pull (Back/Bi)' },
    { id: 'Legs', label: 'Legs Only' },
    { id: 'Arms', label: 'Arms Farm' },
    { id: 'Cardio', label: 'Cardio & Core' }
];

const AIGenerator: React.FC<AIGeneratorProps> = ({ onWorkoutGenerated, onRoutineSaved }) => {
  // State for Wizard Steps
  const [step, setStep] = useState(0); 
  // 0: Persona, 1: Logistics, 2: Focus, 3: Generating, 4: Preview

  // Form Data
  const [persona, setPersona] = useState(PERSONAS[0]);
  const [duration, setDuration] = useState('45 mins');
  const [equipment, setEquipment] = useState('Full Gym');
  const [experience, setExperience] = useState('Intermediate');
  const [focus, setFocus] = useState('Full Body');
  const [goal, setGoal] = useState('Hypertrophy');

  // Generation State
  const [loading, setLoading] = useState(false);
  const [generatedRoutine, setGeneratedRoutine] = useState<AIGeneratedRoutine | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Save Modal State
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [routineName, setRoutineName] = useState('');
  
  const handleGenerate = async () => {
    setStep(3); // Loading View
    setLoading(true);
    setError(null);
    try {
      // Small artificial delay for the "Cool Factor" of the loading animation
      await new Promise(r => setTimeout(r, 1500)); 
      
      const routine = await generateWorkoutPlan(
          goal, 
          equipment, 
          duration, 
          experience,
          focus,
          persona.name
      );
      setGeneratedRoutine(routine);
      setRoutineName(routine.routineName); // Default name
      setStep(4); // Preview View
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate workout. Check API Key or try again.");
      setStep(1); // Go back to logistics on error
    } finally {
      setLoading(false);
    }
  };

  const prepareData = () => {
      if (!generatedRoutine) return null;

      const allExercises = getExercises();
      const workoutExercises: WorkoutExercise[] = [];
      const routineExercisesForSave: Routine['exercises'] = [];
      
      for (const aiEx of generatedRoutine.exercises) {
        let match = allExercises.find(e => e.name.toLowerCase() === aiEx.name.toLowerCase());
        
        if (!match) {
          // Auto-create missing exercise
          match = {
            id: Date.now().toString() + Math.random().toString().slice(2,5),
            name: aiEx.name,
            muscleGroup: (aiEx.muscleGroup as MuscleGroup) || MuscleGroup.OTHER,
            defaultRestSeconds: aiEx.restSeconds
          };
          saveExercise(match);
        }

        const sets = Array.from({ length: aiEx.sets }).map((_, i) => ({
          id: Date.now().toString() + i + Math.random().toString().slice(2,5),
          reps: aiEx.reps.replace(/[^0-9-]/g, ''), 
          weight: '',
          completed: false,
          type: 'normal' as const
        }));

        workoutExercises.push({
          id: Date.now().toString() + Math.random().toString().slice(2,5),
          exerciseId: match.id,
          sets: sets,
          notes: `Rest: ${aiEx.restSeconds}s`
        });

        // Prepare Routine Structure if saving
        routineExercisesForSave.push({
            exerciseId: match.id,
            targetSets: aiEx.sets,
            targetReps: aiEx.reps.replace(/[^0-9-]/g, ''),
            targetRestSeconds: aiEx.restSeconds,
            targetWeight: ''
        });
      }

      const colorHex = persona.id === 'sergeant' ? '#ef4444' : persona.id === 'scientist' ? '#3b82f6' : persona.id === 'athlete' ? '#10b981' : '#8b5cf6';

      return { workoutExercises, routineExercisesForSave, colorHex };
  };

  const handleStartNow = () => {
      const data = prepareData();
      if (!data) return;

      const newWorkout: WorkoutSession = {
        id: Date.now().toString(),
        name: routineName,
        startTime: Date.now(),
        durationSeconds: 0,
        volume: 0,
        exercises: data.workoutExercises,
        color: data.colorHex
      };

      onWorkoutGenerated(newWorkout);
  };

  const handleSaveRoutine = () => {
      const data = prepareData();
      if (!data) return;

      const newRoutine: Routine = {
          id: Date.now().toString(),
          name: routineName,
          color: data.colorHex,
          exercises: data.routineExercisesForSave
      };
      saveRoutine(newRoutine);
      
      // Trigger update in parent component
      if (onRoutineSaved) {
        onRoutineSaved();
      }

      alert("Routine Saved Successfully!");
      setShowSaveModal(false);
  };

  // --- RENDER STEPS ---

  // STEP 0: PERSONA
  if (step === 0) return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        <div className="mb-6">
            <h2 className="text-2xl font-black italic text-white tracking-tighter mb-2">CHOOSE YOUR COACH</h2>
            <p className="text-zinc-400 text-sm">Select the AI personality that will design and guide your workout.</p>
        </div>
        <div className="grid grid-cols-1 gap-3">
            {PERSONAS.map(p => (
                <button 
                    key={p.id}
                    onClick={() => { setPersona(p); setStep(1); }}
                    className={`relative p-1 rounded-2xl transition-all duration-300 group ${persona.id === p.id ? 'scale-[1.02]' : 'hover:scale-[1.01]'}`}
                >
                    <div className={`absolute inset-0 bg-gradient-to-r ${p.color} rounded-2xl opacity-20 group-hover:opacity-40 blur transition-opacity`}></div>
                    <div className="relative bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex items-center gap-4 h-full">
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-white shadow-lg`}>
                            {p.icon}
                        </div>
                        <div className="text-left flex-1">
                            <div className="font-bold text-white text-lg">{p.name}</div>
                            <div className="text-xs text-zinc-500 font-medium">{p.desc}</div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-white transition-colors" />
                    </div>
                </button>
            ))}
        </div>
    </div>
  );

  // STEP 1: LOGISTICS
  if (step === 1) return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
         <button onClick={() => setStep(0)} className="flex items-center gap-1 text-zinc-500 hover:text-white mb-6 text-xs font-bold uppercase tracking-widest transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Coach
         </button>
         
         <div className="mb-8">
            <h2 className="text-2xl font-black italic text-white tracking-tighter mb-2">THE LOGISTICS</h2>
            <p className="text-zinc-400 text-sm">Define your environment and time constraints.</p>
         </div>

         <div className="space-y-6">
            {/* Duration Slider style */}
            <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="w-3 h-3" /> Duration
                </label>
                <div className="grid grid-cols-4 gap-2">
                    {['30 mins', '45 mins', '60 mins', '90 mins'].map(d => (
                        <button 
                            key={d} onClick={() => setDuration(d)}
                            className={`py-3 rounded-xl text-xs font-bold border transition-all ${duration === d ? 'bg-white text-black border-white shadow-lg' : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-700'}`}
                        >
                            {d.split(' ')[0]}m
                        </button>
                    ))}
                </div>
            </div>

            {/* Equipment */}
            <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Dumbbell className="w-3 h-3" /> Equipment
                </label>
                <div className="grid grid-cols-2 gap-2">
                    {['Full Gym', 'Dumbbells Only', 'Barbell Only', 'Home Gym'].map(e => (
                        <button 
                            key={e} onClick={() => setEquipment(e)}
                            className={`py-3 px-4 rounded-xl text-left text-xs font-bold border transition-all ${equipment === e ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/30' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:bg-zinc-800/80'}`}
                        >
                            {e}
                        </button>
                    ))}
                </div>
            </div>

             {/* Experience */}
             <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Crown className="w-3 h-3" /> Experience
                </label>
                <div className="bg-zinc-900 p-1 rounded-xl border border-zinc-800 flex">
                    {['Beginner', 'Intermediate', 'Advanced'].map(e => (
                         <button 
                            key={e} onClick={() => setExperience(e)}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${experience === e ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            {e}
                        </button>
                    ))}
                </div>
            </div>
         </div>

         <div className="mt-auto pt-8">
            <button 
                onClick={() => setStep(2)}
                className="w-full py-4 bg-white hover:bg-zinc-200 text-black font-black rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
            >
                NEXT STEP <ArrowRight className="w-5 h-5" />
            </button>
         </div>
    </div>
  );

  // STEP 2: FOCUS & GOAL
  if (step === 2) return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
         <button onClick={() => setStep(1)} className="flex items-center gap-1 text-zinc-500 hover:text-white mb-6 text-xs font-bold uppercase tracking-widest transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Logistics
         </button>
         
         <div className="mb-8">
            <h2 className="text-2xl font-black italic text-white tracking-tighter mb-2">THE MISSION</h2>
            <p className="text-zinc-400 text-sm">What exactly are we destroying today?</p>
         </div>

         <div className="space-y-6">
            {/* Goal */}
            <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Target className="w-3 h-3" /> Primary Goal
                </label>
                <select 
                   value={goal} onChange={(e) => setGoal(e.target.value)}
                   className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-white font-bold text-sm focus:border-blue-500 outline-none appearance-none"
                >
                    <option value="Hypertrophy">Build Muscle (Hypertrophy)</option>
                    <option value="Strength">Strength (Powerlifting)</option>
                    <option value="Endurance">Endurance / Conditioning</option>
                    <option value="Fat Loss">Fat Loss (Metabolic)</option>
                </select>
            </div>

            {/* Focus Area Grid */}
            <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Zap className="w-3 h-3" /> Target Muscle Group
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-1 custom-scrollbar">
                    {FOCUS_AREAS.map(f => (
                        <button 
                            key={f.id} onClick={() => setFocus(f.id)}
                            className={`p-4 rounded-xl text-left border transition-all ${focus === f.id ? 'bg-gradient-to-br from-blue-900/50 to-purple-900/50 border-blue-500/50 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                        >
                            <div className="font-bold text-sm">{f.label}</div>
                        </button>
                    ))}
                </div>
            </div>
         </div>

         <div className="mt-auto pt-8">
             {error && (
                <div className="mb-4 bg-red-900/20 border border-red-900/50 p-3 rounded-lg flex items-center gap-2 text-red-400 text-xs font-bold">
                    <ShieldAlert className="w-4 h-4" /> {error}
                </div>
             )}
            <button 
                onClick={handleGenerate}
                disabled={loading}
                className={`w-full py-4 font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${loading ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:scale-[1.02]'}`}
            >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Sparkles className="w-5 h-5 fill-current" /> GENERATE PROGRAM</>}
            </button>
         </div>
    </div>
  );

  // STEP 3: LOADING VIEW
  if (step === 3) return (
      <div className="flex flex-col h-full items-center justify-center pb-20 animate-in fade-in duration-700">
          <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
              <div className="w-24 h-24 bg-zinc-900 rounded-3xl border border-zinc-800 flex items-center justify-center relative z-10 shadow-2xl">
                  <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
              </div>
          </div>
          
          <h2 className="text-xl font-black italic text-white mt-8 tracking-tight animate-pulse">ANALYZING BIOMETRICS...</h2>
          <p className="text-zinc-500 text-sm mt-2 font-medium">The {persona.name} is constructing your session.</p>

          <div className="mt-8 flex gap-2">
               <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0s'}}></div>
               <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.1s'}}></div>
               <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.2s'}}></div>
          </div>
      </div>
  );

  // STEP 4: PREVIEW
  if (step === 4 && generatedRoutine) return (
     <div className="flex flex-col h-full animate-in zoom-in-95 duration-500 pb-20">
         <div className="bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex-1 flex flex-col">
             {/* Decorative BG */}
             <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-b ${persona.color} opacity-10 blur-3xl -mr-16 -mt-16 pointer-events-none`}></div>
             
             <div className="relative z-10 mb-6">
                 <div className="flex items-center gap-3 mb-2">
                     <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${persona.color} text-[10px] font-bold text-white uppercase tracking-wider shadow-lg`}>
                         {persona.name}
                     </div>
                     <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider border border-zinc-800 px-2 py-1 rounded-full">
                         {duration}
                     </div>
                 </div>
                 <h2 className="text-3xl font-black italic text-white tracking-tighter leading-none mb-2">{generatedRoutine.routineName}</h2>
                 <p className="text-sm text-zinc-400 leading-relaxed border-l-2 border-zinc-700 pl-3 italic">
                     "{generatedRoutine.description}"
                 </p>
             </div>

             <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar relative z-10">
                 {generatedRoutine.exercises.map((ex, i) => (
                     <div key={i} className="bg-zinc-800/50 border border-white/5 p-4 rounded-xl flex justify-between items-center">
                         <div>
                             <div className="font-bold text-white text-sm">{ex.name}</div>
                             <div className="text-[10px] text-zinc-400 font-bold uppercase mt-1">
                                 {ex.sets} Sets • {ex.reps} Reps • {ex.restSeconds}s Rest
                             </div>
                         </div>
                         <div className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-xs font-bold text-zinc-500 border border-white/5">
                             {i + 1}
                         </div>
                     </div>
                 ))}
             </div>
             
             <div className="mt-6 pt-4 border-t border-white/5 grid grid-cols-2 gap-3 relative z-10">
                 <button 
                    onClick={() => setStep(2)}
                    className="py-3 rounded-xl font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-xs uppercase tracking-widest"
                 >
                     Regenerate
                 </button>
                 <button 
                    onClick={() => setShowSaveModal(true)}
                    className="py-3 rounded-xl font-black bg-white text-black hover:bg-zinc-200 transition-colors text-sm flex items-center justify-center gap-2 shadow-lg"
                 >
                     PROCEED
                 </button>
             </div>
         </div>

         {/* SAVE MODAL */}
         {showSaveModal && (
             <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                 <div className="bg-zinc-900 w-full rounded-3xl border border-zinc-800 shadow-2xl p-6 relative animate-in zoom-in-95">
                     <button onClick={() => setShowSaveModal(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                     
                     <div className="flex items-center gap-3 mb-6">
                         <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center text-blue-500 border border-blue-500/20">
                             <Save className="w-6 h-6" />
                         </div>
                         <h3 className="text-xl font-black italic text-white tracking-tighter">OPTIONS</h3>
                     </div>

                     <div className="space-y-4 mb-6">
                         <div>
                             <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 block">Routine Name</label>
                             <input 
                                value={routineName}
                                onChange={(e) => setRoutineName(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white font-bold text-lg focus:border-blue-500 outline-none"
                             />
                         </div>
                     </div>

                     <div className="grid grid-cols-2 gap-3">
                         <button 
                             onClick={handleSaveRoutine}
                             className="py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl transition-colors border border-zinc-700 flex flex-col items-center justify-center gap-1"
                         >
                             <Save className="w-5 h-5" />
                             <span className="text-xs uppercase">Save Routine</span>
                         </button>
                         
                         <button 
                             onClick={handleStartNow}
                             className="py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/20 transition-all flex flex-col items-center justify-center gap-1"
                         >
                             <Play className="w-5 h-5 fill-current" />
                             <span className="text-xs uppercase">Start Session</span>
                         </button>
                     </div>
                 </div>
             </div>
         )}
     </div>
  );

  return null;
};

export default AIGenerator;
