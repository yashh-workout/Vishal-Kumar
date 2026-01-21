
import React, { useState, useEffect, useRef } from 'react';
import { History as HistoryIcon, Sparkles, Plus, User, Dumbbell, ClipboardList, Play, ChevronRight, ChevronLeft, Calendar as CalendarIcon, Ruler, Zap, Pencil, Users } from 'lucide-react';
import { WorkoutSession, Routine, WorkoutExercise } from './types';
import { getWorkouts, getActiveWorkout, saveActiveWorkout, getRoutines, deleteRoutine, getNutritionDay, getLocalDateKey, getGamificationStats } from './services/storage';
import { getSupabase } from './services/supabase';
import { pushToCloud, pullFromCloud } from './services/sync';

import WorkoutSessionView from './components/WorkoutSessionView';
import History from './components/History';
import Analytics from './components/Analytics';
import AIGenerator from './components/AIGenerator';
import RoutineCreator from './components/RoutineCreator';
import ConfirmationModal from './components/ConfirmationModal';
import AuthModal from './components/AuthModal';
import MeasurementsView from './components/MeasurementsView';
import NutritionView from './components/NutritionView';
import CalendarView from './components/CalendarView';
import ProfileView from './components/ProfileView';
import SideQuestOverlay from './components/SideQuestOverlay';
import SocialView from './components/SocialView';

const App = () => {
  const [activeTab, setActiveTab] = useState<'history' | 'calendar' | 'analytics' | 'measure' | 'profile' | 'social'>('history');
  
  // Workout States
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [editingPastWorkout, setEditingPastWorkout] = useState<WorkoutSession | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Modal States
  const [showRoutineCreator, setShowRoutineCreator] = useState(false);
  const [routineToEdit, setRoutineToEdit] = useState<Routine | null>(null);
  const [showWorkoutLauncher, setShowWorkoutLauncher] = useState(false);
  const [showDiscardWorkoutModal, setShowDiscardWorkoutModal] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [showNutritionModal, setShowNutritionModal] = useState(false);
  const [routineToDelete, setRoutineToDelete] = useState<string | null>(null);
  
  // Data
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [todayProtein, setTodayProtein] = useState(0);
  const [streak, setStreak] = useState(0);

  // Cloud State
  const [user, setUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // Load initial data
    setWorkouts(getWorkouts());
    setActiveWorkout(getActiveWorkout());
    setRoutines(getRoutines());
    updateProtein();
    updateStreak();

    // Check Cloud Session
    const supabase = getSupabase();
    if (supabase) {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) {
                setUser(data.user);
                handleCloudPull(true); // Silent pull on load
            }
        });
    }
  }, [refreshTrigger]);

  const updateProtein = () => {
    const dateKey = getLocalDateKey(new Date()); 
    const day = getNutritionDay(dateKey);
    const total = day?.entries.reduce((acc, curr) => acc + curr.protein, 0) || 0;
    setTodayProtein(total);
  };

  const updateStreak = () => {
    const stats = getGamificationStats();
    setStreak(stats.currentStreak);
  };

  const handleCloseNutrition = () => {
      setShowNutritionModal(false);
      updateProtein(); // Refresh widget on close
  };

  const refreshData = () => {
    setWorkouts(getWorkouts());
    setRoutines(getRoutines());
    updateStreak();
    setRefreshTrigger(prev => prev + 1);
  };

  // Sync Wrappers
  const handleCloudPush = async () => {
      if (!user) return;
      setIsSyncing(true);
      try {
          await pushToCloud();
      } catch (e) {
          console.error("Auto-sync failed", e);
      } finally {
          setIsSyncing(false);
      }
  };

  const handleCloudPull = async (silent = false) => {
      if (!user) return;
      if (!silent) setIsSyncing(true);
      try {
          const updated = await pullFromCloud();
          if (updated) refreshData();
      } catch (e) {
          console.error("Pull failed", e);
      } finally {
          if (!silent) setIsSyncing(false);
      }
  };

  const handleStartEmptyWorkout = () => {
    const newWorkout: WorkoutSession = {
      id: Date.now().toString(),
      name: 'Evening Workout', 
      startTime: Date.now(),
      durationSeconds: 0,
      volume: 0,
      exercises: []
    };
    setActiveWorkout(newWorkout);
    saveActiveWorkout(newWorkout);
    setShowWorkoutLauncher(false);
  };

  const handleStartPastEmpty = (name: string, date: Date) => {
      // Ensure the workout is timestamped for the specific date provided
      const newWorkout: WorkoutSession = {
          id: Date.now().toString(),
          name: name || 'Retroactive Workout',
          startTime: date.getTime(),
          durationSeconds: 0,
          volume: 0,
          exercises: []
      };
      setEditingPastWorkout(newWorkout);
      // We don't save active workout here because we are editing past
  };

  const handleStartPastRoutine = (routine: Routine, date: Date) => {
      const timestamp = Date.now();
      const workoutExercises: WorkoutExercise[] = routine.exercises.map((ex, exIdx) => ({
        id: `we-${timestamp}-${exIdx}-${Math.random().toString(36).substr(2, 5)}`,
        exerciseId: ex.exerciseId,
        sets: Array.from({ length: ex.targetSets }).map((_, sIdx) => ({
            id: `ws-${timestamp}-${exIdx}-${sIdx}-${Math.random().toString(36).substr(2, 5)}`,
            reps: ex.targetReps || '', 
            weight: ex.targetWeight || '', 
            completed: false,
            type: 'normal'
        })),
        notes: ex.targetRestSeconds ? `Target Rest: ${ex.targetRestSeconds}s` : undefined
    }));

    const newWorkout: WorkoutSession = {
        id: timestamp.toString(),
        name: routine.name,
        color: routine.color,
        startTime: date.getTime(), // Use passed date
        durationSeconds: 0,
        volume: 0,
        exercises: workoutExercises
    };

    setEditingPastWorkout(newWorkout);
  };

  const handleStartRoutine = (routine: Routine) => {
    // Convert Routine to Workout with safe ID generation
    const timestamp = Date.now();
    const workoutExercises: WorkoutExercise[] = routine.exercises.map((ex, exIdx) => ({
        id: `we-${timestamp}-${exIdx}-${Math.random().toString(36).substr(2, 5)}`,
        exerciseId: ex.exerciseId,
        sets: Array.from({ length: ex.targetSets }).map((_, sIdx) => ({
            id: `ws-${timestamp}-${exIdx}-${sIdx}-${Math.random().toString(36).substr(2, 5)}`,
            reps: ex.targetReps || '', // Pre-fill Reps
            weight: ex.targetWeight || '', // Pre-fill Weight
            completed: false,
            type: 'normal'
        })),
        notes: ex.targetRestSeconds ? `Target Rest: ${ex.targetRestSeconds}s` : undefined
    }));

    const newWorkout: WorkoutSession = {
        id: timestamp.toString(),
        name: routine.name,
        color: routine.color, // Pass the color!
        startTime: timestamp,
        durationSeconds: 0,
        volume: 0,
        exercises: workoutExercises
    };

    setActiveWorkout(newWorkout);
    saveActiveWorkout(newWorkout);
    setShowWorkoutLauncher(false);
    setActiveTab('history'); 
  };

  const handleWorkoutFinish = () => {
    setActiveWorkout(null);
    saveActiveWorkout(null);
    refreshData();
    setActiveTab('history');
    handleCloudPush(); // Auto-backup
  };
  
  const handlePastWorkoutUpdate = () => {
      setEditingPastWorkout(null);
      refreshData();
      handleCloudPush();
  };

  const handleDiscardWorkoutConfirm = () => {
    setActiveWorkout(null);
    saveActiveWorkout(null);
    setShowDiscardWorkoutModal(false);
  };

  const confirmDeleteRoutine = () => {
      if (routineToDelete) {
          deleteRoutine(routineToDelete);
          refreshData();
          handleCloudPush(); 
          setRoutineToDelete(null);
      }
  };

  const handleDeleteRoutine = (id: string) => {
      setRoutineToDelete(id);
  };

  const handleEditRoutine = (routine: Routine) => {
     setRoutineToEdit(routine);
     setShowRoutineCreator(true);
  };
  
  const handleEditPastWorkout = (workout: WorkoutSession) => {
      setEditingPastWorkout(workout);
  };

  const handleLoginSuccess = () => {
      const supabase = getSupabase();
      if (supabase) {
          supabase.auth.getUser().then(({ data }) => {
             setUser(data.user);
             handleCloudPull(); // Sync immediately on login
          });
      }
  };

  const handleLogout = async () => {
      const supabase = getSupabase();
      if (supabase) {
          await supabase.auth.signOut();
          setUser(null);
      }
  };

  // Main Render
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-blue-500/30">
      
      {/* Side Quest Overlay (Persists across tabs) */}
      <SideQuestOverlay refreshTrigger={refreshTrigger} onRefresh={refreshData} />

      {/* GLOBAL HEADER */}
      <div className="fixed top-0 left-0 right-0 bg-zinc-950/80 backdrop-blur-xl border-b border-white/5 px-4 py-3 z-30 flex justify-between items-center h-[60px]">
         <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 skew-x-[-12deg] flex items-center justify-center rounded-sm shadow-[0_0_15px_rgba(37,99,235,0.4)]">
                <Dumbbell className="text-white w-5 h-5 skew-x-[12deg]" strokeWidth={3} />
            </div>
            <span className="font-black italic text-xl tracking-tighter text-white">BEAST</span>
         </div>
         
         <div className="flex items-center gap-3">
             {/* Streak Counter */}
             <div className="flex items-center gap-1 bg-zinc-900/50 border border-zinc-800 rounded-full px-2 py-1">
                 <Zap className={`w-4 h-4 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-zinc-600'}`} />
                 <span className={`text-xs font-bold ${streak > 0 ? 'text-white' : 'text-zinc-600'}`}>{streak}</span>
             </div>

             {/* Live Protein Widget */}
             <button 
                onClick={() => setShowNutritionModal(true)}
                className="w-9 h-9 relative group"
             >
                 <svg className="w-full h-full transform -rotate-90">
                    <circle cx="18" cy="18" r="16" stroke="#27272a" strokeWidth="3" fill="transparent" />
                    <circle 
                      cx="18" cy="18" r="16" 
                      stroke="#3b82f6" strokeWidth="3" fill="transparent" 
                      strokeDasharray={2 * Math.PI * 16}
                      strokeDashoffset={2 * Math.PI * 16 * (1 - Math.min(todayProtein/180, 1))}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                 </svg>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white">{todayProtein}</span>
                 </div>
             </button>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="pt-[60px]">
        {activeWorkout ? (
            <WorkoutSessionView 
                initialWorkout={activeWorkout} 
                onFinish={handleWorkoutFinish}
                onCancel={() => setShowDiscardWorkoutModal(true)}
            />
        ) : editingPastWorkout ? (
            <WorkoutSessionView
                initialWorkout={editingPastWorkout}
                onFinish={handlePastWorkoutUpdate}
                onCancel={() => setEditingPastWorkout(null)}
                isEditingPast={true}
            />
        ) : (
            <>
                {activeTab === 'history' && (
                    <History 
                        workouts={workouts} 
                        onRefresh={refreshData} 
                        onEditWorkout={handleEditPastWorkout}
                    />
                )}
                {activeTab === 'calendar' && (
                    <CalendarView 
                        workouts={workouts} 
                        onStartPastEmpty={handleStartPastEmpty}
                        onStartPastRoutine={handleStartPastRoutine}
                    />
                )}
                {activeTab === 'social' && <SocialView onNavigate={setActiveTab} onRoutineSaved={refreshData} />}
                {activeTab === 'measure' && (
                    <div className="pb-32">
                         <MeasurementsView onClose={() => setActiveTab('history')} /> 
                    </div>
                )}
                {activeTab === 'profile' && (
                    <ProfileView 
                      workouts={workouts}
                      routines={routines}
                      user={user}
                      onLogout={handleLogout}
                      onCloudPush={handleCloudPush}
                      onCloudPull={() => handleCloudPull()}
                      isSyncing={isSyncing}
                      onStartRoutine={handleStartRoutine}
                      onEditRoutine={handleEditRoutine}
                      onDeleteRoutine={handleDeleteRoutine}
                      onRefreshData={refreshData}
                      setShowAuthModal={setShowAuthModal}
                      onNavigate={setActiveTab}
                    />
                )}
            </>
        )}
      </div>

      {/* Bottom Navigation */}
      {!activeWorkout && !editingPastWorkout && (
        <div className="fixed bottom-0 left-0 right-0 bg-zinc-950/90 backdrop-blur-lg border-t border-white/5 pb-safe z-30">
          <div className="flex justify-around items-center h-16 px-1 relative">
             
             {/* Nav Items */}
             <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1 w-12 transition-colors ${activeTab === 'history' ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'}`}>
                <HistoryIcon className="w-6 h-6" strokeWidth={activeTab === 'history' ? 3 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Feed</span>
             </button>

             <button onClick={() => setActiveTab('calendar')} className={`flex flex-col items-center gap-1 w-12 transition-colors ${activeTab === 'calendar' ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'}`}>
                <CalendarIcon className="w-6 h-6" strokeWidth={activeTab === 'calendar' ? 3 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Log</span>
             </button>

             {/* FAB - Workout Launcher */}
             <div className="relative -top-5">
                <button 
                  onClick={() => setShowWorkoutLauncher(true)}
                  className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:scale-105 active:scale-95 transition-all border-4 border-zinc-950"
                >
                  <Plus className="w-8 h-8" strokeWidth={3} />
                </button>
             </div>

             <button onClick={() => setActiveTab('social')} className={`flex flex-col items-center gap-1 w-12 transition-colors ${activeTab === 'social' ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'}`}>
                <Users className="w-6 h-6" strokeWidth={activeTab === 'social' ? 3 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Social</span>
             </button>

             <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center gap-1 w-12 transition-colors ${activeTab === 'profile' ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'}`}>
                <User className="w-6 h-6" strokeWidth={activeTab === 'profile' ? 3 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Profile</span>
             </button>
          </div>
        </div>
      )}

      {/* Workout Launcher Modal */}
      {showWorkoutLauncher && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center animate-in fade-in duration-200">
           <div 
             className="bg-zinc-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 border border-zinc-800 shadow-2xl relative animate-in slide-in-from-bottom-10"
             onClick={e => e.stopPropagation()}
           >
              <div className="w-12 h-1 bg-zinc-700 rounded-full mx-auto mb-6 opacity-50" />
              <button 
                onClick={() => setShowWorkoutLauncher(false)} 
                className="absolute top-4 right-4 flex items-center gap-1 pl-2 pr-3 py-1.5 bg-zinc-800/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-all border border-zinc-700/50 backdrop-blur-md group"
              >
                 <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                 <span className="text-xs font-bold uppercase tracking-wider">Back</span>
              </button>

              <h2 className="text-xl font-black italic text-white tracking-tighter mb-6">START WORKOUT</h2>

              <div className="space-y-3">
                 <button 
                    onClick={handleStartEmptyWorkout}
                    className="w-full p-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold flex items-center justify-between group transition-all shadow-lg shadow-blue-900/20"
                 >
                    <div className="flex items-center gap-4">
                       <div className="p-2 bg-white/20 rounded-lg"><Plus className="w-6 h-6" /></div>
                       <div className="text-left">
                          <div className="text-sm font-black uppercase tracking-wide">Quick Start</div>
                          <div className="text-xs text-blue-200 font-medium opacity-80">Start an empty session</div>
                       </div>
                    </div>
                    <ChevronRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
                 </button>

                 <button 
                    onClick={() => { setShowWorkoutLauncher(false); setRoutineToEdit(null); setShowRoutineCreator(true); }}
                    className="w-full p-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl font-bold flex items-center justify-between group transition-all border border-zinc-700"
                 >
                    <div className="flex items-center gap-4">
                       <div className="p-2 bg-zinc-700 rounded-lg text-emerald-400"><ClipboardList className="w-6 h-6" /></div>
                       <div className="text-left">
                          <div className="text-sm font-black uppercase tracking-wide">Create Routine</div>
                          <div className="text-xs text-zinc-400 font-medium">Design a new plan</div>
                       </div>
                    </div>
                    <ChevronRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
                 </button>

                 <button 
                    onClick={() => { setShowWorkoutLauncher(false); setShowAIGenerator(true); }}
                    className="w-full p-4 bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-purple-500/30 hover:border-purple-500/50 text-white rounded-2xl font-bold flex items-center justify-between group transition-all"
                 >
                    <div className="flex items-center gap-4">
                       <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400"><Sparkles className="w-6 h-6" /></div>
                       <div className="text-left">
                          <div className="text-sm font-black uppercase tracking-wide">AI Coach</div>
                          <div className="text-xs text-purple-300 font-medium">Generate a workout</div>
                       </div>
                    </div>
                    <ChevronRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
                 </button>
              </div>

              {/* My Routines List (Mini) */}
              <div className="mt-8">
                 <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 pl-2">My Routines</h3>
                 <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {routines.map(routine => (
                       <div 
                          key={routine.id}
                          className="w-full p-3 bg-zinc-950 border border-zinc-800 hover:border-zinc-600 rounded-xl flex items-center justify-between group transition-all relative overflow-hidden"
                       >
                          {routine.color && (
                             <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: routine.color }}></div>
                          )}
                          <button 
                            onClick={() => handleStartRoutine(routine)}
                            className="flex-1 text-left font-bold text-zinc-300 group-hover:text-white transition-colors pl-2 flex items-center gap-2"
                          >
                              {routine.name}
                          </button>
                          
                          <div className="flex items-center gap-1">
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleEditRoutine(routine); setShowWorkoutLauncher(false); }}
                                className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-600 hover:text-white transition-colors"
                              >
                                  <Pencil className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleStartRoutine(routine)}
                                className="p-2 bg-zinc-800 rounded-lg text-zinc-400 hover:text-blue-500 hover:bg-zinc-700 transition-colors"
                              >
                                  <Play className="w-4 h-4 fill-current" />
                              </button>
                          </div>
                       </div>
                    ))}
                    {routines.length === 0 && (
                        <p className="text-zinc-600 text-xs italic pl-2">No routines found.</p>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Routine Creator Modal */}
      {showRoutineCreator && (
        <RoutineCreator 
            onClose={() => setShowRoutineCreator(false)} 
            onSave={() => {
                setShowRoutineCreator(false);
                refreshData();
                setRoutineToEdit(null);
            }} 
            initialRoutine={routineToEdit}
        />
      )}

      {/* AI Generator Modal */}
      {showAIGenerator && (
         <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col animate-in slide-in-from-bottom-10 duration-300">
             <div className="px-4 py-4 bg-zinc-900/90 backdrop-blur-xl border-b border-zinc-800 flex items-center justify-between sticky top-0 z-20">
                <button 
                  onClick={() => setShowAIGenerator(false)} 
                  className="flex items-center gap-1 pl-2 pr-3 py-1.5 bg-zinc-800/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-all border border-zinc-700/50 backdrop-blur-md group"
                >
                   <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                   <span className="text-xs font-bold uppercase tracking-wider">Back</span>
                </button>
                <h2 className="text-lg font-black italic text-white tracking-tighter">AI COACH</h2>
                <div className="w-16"></div>
             </div>
             <div className="flex-1 overflow-y-auto pt-4">
                 <AIGenerator 
                    onWorkoutGenerated={(w) => {
                         setActiveWorkout(w);
                         saveActiveWorkout(w);
                         setShowAIGenerator(false);
                     }} 
                    onRoutineSaved={() => {
                        refreshData(); // Updates routines list in App state
                    }}
                 />
             </div>
         </div>
      )}

      {/* Nutrition Modal (Global) */}
      {showNutritionModal && (
          <div className="fixed inset-0 z-[60] flex flex-col">
             <NutritionView onClose={handleCloseNutrition} />
          </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
          <AuthModal 
              onClose={() => setShowAuthModal(false)}
              onLoginSuccess={handleLoginSuccess}
          />
      )}

      {/* Workout Discard Confirmation */}
      <ConfirmationModal 
        isOpen={showDiscardWorkoutModal}
        onCancel={() => setShowDiscardWorkoutModal(false)}
        onConfirm={handleDiscardWorkoutConfirm}
        title="Discard Workout?"
        description="Current progress will be lost. Are you sure?"
        confirmText="Discard"
        isDestructive={true}
      />

      {/* Routine Delete Confirmation */}
      <ConfirmationModal 
        isOpen={!!routineToDelete}
        onCancel={() => setRoutineToDelete(null)}
        onConfirm={confirmDeleteRoutine}
        title="Delete Routine?"
        description="This will permanently delete this routine template."
        confirmText="Delete"
        isDestructive={true}
      />
    </div>
  );
};

export default App;
