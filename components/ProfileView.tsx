
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User, Cloud, RefreshCw, CheckCircle, Upload, Download, LogOut, Settings, Play, Pencil, Trash2, Database, HelpCircle, Trophy, Zap, Crown, Flame, ArrowRight, Sword, Plus, Camera, BarChart3, Clock, Users, X, ChevronRight, Activity, Calendar, Ruler, Dumbbell, ClipboardList } from 'lucide-react';
import { WorkoutSession, Routine, UserStats, SideQuestTemplate } from '../types';
import { getGamificationStats, getSideQuests, saveSideQuests, factoryReset, getStorageUsage, getCustomQuestTemplates, saveCustomQuestTemplate, deleteCustomQuestTemplate, getProfilePicture, saveProfilePicture, getExercises } from '../services/storage';
import { SIDE_QUEST_TEMPLATES, LEVEL_THRESHOLDS } from '../constants';
import CustomQuestModal from './CustomQuestModal';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, CartesianGrid, YAxis, Cell } from 'recharts';
import ExerciseList from './ExerciseList';
import WorkoutDetailModal from './WorkoutDetailModal';
import BodyHeatmap from './BodyHeatmap';

interface ProfileViewProps {
  workouts: WorkoutSession[];
  routines: Routine[];
  user: any;
  onLogout: () => void;
  onCloudPush: () => void;
  onCloudPull: () => void;
  isSyncing: boolean;
  onStartRoutine: (r: Routine) => void;
  onEditRoutine: (r: Routine) => void;
  onDeleteRoutine: (id: string) => void;
  onRefreshData: () => void;
  setShowAuthModal: (v: boolean) => void;
  onNavigate: (tab: any) => void;
}

// --- MOCK DATA FOR SOCIAL (Visual Only) ---
const MOCK_FOLLOWERS = [
    { id: 1, name: 'Sarah Connor', level: 14, icon: '🤖' },
    { id: 2, name: 'Mike Tyson', level: 42, icon: '🥊' },
    { id: 3, name: 'Ronnie C.', level: 99, icon: '💪' },
    { id: 4, name: 'Jane Doe', level: 5, icon: '🏃‍♀️' },
];

const MOCK_FOLLOWING = [
    { id: 2, name: 'Mike Tyson', level: 42, icon: '🥊' },
    { id: 3, name: 'Ronnie C.', level: 99, icon: '💪' },
    { id: 5, name: 'David Goggins', level: 100, icon: '🧠' },
];

const ProfileView: React.FC<ProfileViewProps> = ({ 
    workouts, routines, user, onLogout, onCloudPush, onCloudPull, isSyncing,
    onStartRoutine, onEditRoutine, onDeleteRoutine, onRefreshData, setShowAuthModal, onNavigate
}) => {
    const [stats, setStats] = useState<UserStats | null>(null);
    const [storageUsed, setStorageUsed] = useState<string>('0 KB');
    const [showCustomQuestModal, setShowCustomQuestModal] = useState(false);
    const [customTemplates, setCustomTemplates] = useState<SideQuestTemplate[]>([]);
    const [selectedWorkout, setSelectedWorkout] = useState<WorkoutSession | null>(null);
    
    // New State for Premium Features
    const [profilePic, setProfilePic] = useState<string | null>(null);
    const [chartMetric, setChartMetric] = useState<'volume' | 'time' | 'reps'>('volume');
    const [showFollowModal, setShowFollowModal] = useState<'followers' | 'following' | null>(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showExerciseLibrary, setShowExerciseLibrary] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const allExercises = getExercises();

    useEffect(() => {
        setStats(getGamificationStats());
        setStorageUsed(getStorageUsage());
        setCustomTemplates(getCustomQuestTemplates() || []);
        setProfilePic(getProfilePicture());
    }, [workouts]); 

    // --- AGGREGATE CHART DATA (WEEKLY) ---
    const chartData = useMemo(() => {
        const weeks = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize to midnight to avoid time-of-day bugs

        // Find the Monday of the current week
        const currentMonday = new Date(today);
        const day = currentMonday.getDay() || 7; // 1=Mon, 7=Sun
        if (day !== 1) {
            currentMonday.setDate(currentMonday.getDate() - (day - 1));
        }

        // Generate last 10 weeks
        for (let i = 9; i >= 0; i--) {
            const startOfWeek = new Date(currentMonday);
            startOfWeek.setDate(startOfWeek.getDate() - (i * 7));
            
            const dateStr = startOfWeek.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            
            weeks.push({
                date: dateStr,
                fullDate: startOfWeek,
                volume: 0,
                time: 0,
                reps: 0,
                isCurrent: i === 0
            });
        }
        
        if (workouts) {
            workouts.forEach(w => {
                const wTime = w.startTime;
                
                // Find closest week bucket
                const week = weeks.find(wk => {
                    const wkStart = wk.fullDate.getTime();
                    const wkEnd = wkStart + (7 * 24 * 60 * 60 * 1000); // 7 days later
                    return wTime >= wkStart && wTime < wkEnd;
                });
                
                if (week) {
                    week.volume += w.volume;
                    week.time += (w.durationSeconds / 3600); // Hours
                    
                    let reps = 0;
                    w.exercises?.forEach(ex => {
                        ex.sets?.forEach(s => {
                            if (s.completed) reps += parseFloat(s.reps.toString()) || 0;
                        });
                    });
                    week.reps += reps;
                }
            });
        }
        
        return weeks;
    }, [workouts]);

    const currentWeekValue = useMemo(() => {
        const current = chartData[chartData.length - 1];
        if (!current) return 0;
        if (chartMetric === 'volume') return current.volume.toLocaleString() + ' kg';
        if (chartMetric === 'time') return Math.round(current.time) + ' hours';
        if (chartMetric === 'reps') return current.reps + ' Reps';
        return 0;
    }, [chartData, chartMetric]);

    // --- WEEKLY ANATOMY LOGIC ---
    const weeklyMuscles = useMemo(() => {
        const now = new Date();
        now.setHours(0,0,0,0);
        
        const startOfWeek = new Date(now);
        const day = startOfWeek.getDay() || 7; 
        if (day !== 1) startOfWeek.setDate(startOfWeek.getDate() - (day - 1));

        const currentWeekWorkouts = workouts.filter(w => w.startTime >= startOfWeek.getTime());
        
        const muscles = new Set<string>();
        currentWeekWorkouts.forEach(w => {
            w.exercises.forEach(ex => {
                const def = allExercises.find(e => e.id === ex.exerciseId);
                if(def) {
                    muscles.add(def.muscleGroup);
                    if(def.secondaryMuscles) def.secondaryMuscles.forEach(m => muscles.add(m));
                }
            });
        });
        return Array.from(muscles);
    }, [workouts, allExercises]);

    // --- PROFILE PIC HANDLER ---
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                saveProfilePicture(base64);
                setProfilePic(base64);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleActivateQuest = (template: SideQuestTemplate) => {
        const currentQuests = getSideQuests() || [];
        if (currentQuests.some(q => q.templateId === template.id)) {
            alert("You already have this quest active! Check your screen widgets.");
            return;
        }

        const newQuest = {
            id: Date.now().toString(),
            templateId: template.id,
            name: template.name,
            icon: template.icon,
            color: template.color,
            targetReps: template.defaultTarget,
            currentReps: 0,
            setsCompleted: 0,
            unit: template.unit as 'reps' | 'seconds' | undefined,
            position: { 
                x: window.innerWidth - 80, 
                y: Math.min(window.innerHeight - 150, 150 + ((currentQuests?.length || 0) * 80)) 
            }
        };

        saveSideQuests([...currentQuests, newQuest]);
        onRefreshData();
    };

    const handleSaveCustomTemplate = (data: { name: string, icon: string, color: string, target: number, unit: 'reps' | 'seconds' }) => {
        const newTemplate: SideQuestTemplate = {
            id: `custom_${Date.now()}`,
            name: data.name,
            icon: data.icon,
            color: data.color,
            defaultTarget: data.target,
            unit: data.unit,
            isCustom: true
        };
        saveCustomQuestTemplate(newTemplate);
        setCustomTemplates(getCustomQuestTemplates() || []);
        setShowCustomQuestModal(false);
    };

    const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm("Delete this custom quest?")) {
            deleteCustomQuestTemplate(id);
            setCustomTemplates(getCustomQuestTemplates() || []);
        }
    };

    if (!stats) return null;

    const allTemplates = [...(customTemplates || []), ...SIDE_QUEST_TEMPLATES].filter(Boolean);

    return (
        <div className="flex flex-col h-full bg-black pb-32 animate-in fade-in duration-500 relative">
            
            {/* 1. HEADER (Styled exactly like screenshot) */}
            <div className="pt-8 pb-4 px-4 bg-black relative">
                 <div className="flex items-center gap-4">
                     {/* Profile Picture */}
                     <div className="relative group">
                         <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg overflow-hidden border-2 border-zinc-800">
                             {profilePic ? (
                                 <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                             ) : (
                                 <span>{user?.email?.charAt(0).toUpperCase() || 'B'}</span>
                             )}
                             
                             {/* Edit Overlay */}
                             <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                             >
                                 <Camera className="w-8 h-8 text-white" />
                             </button>
                             <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*" 
                                onChange={handleImageUpload}
                             />
                         </div>
                     </div>

                     <div className="flex-1">
                         <div className="flex justify-between items-start">
                             <div>
                                 <h2 className="text-2xl font-bold text-white">
                                     {user?.email ? user.email.split('@')[0] : 'Vishal'}
                                 </h2>
                                 <button onClick={() => fileInputRef.current?.click()} className="text-blue-500 text-sm font-medium">Edit Profile</button>
                             </div>
                             <div className="flex gap-4">
                                <button onClick={onCloudPush} className="text-zinc-400 hover:text-white"><Upload className="w-6 h-6" /></button>
                                <button onClick={() => setShowAuthModal(true)} className="text-zinc-400 hover:text-white"><Settings className="w-6 h-6" /></button>
                             </div>
                         </div>
                         
                         {/* Stats Row */}
                         <div className="flex justify-between mt-4 pr-2">
                             <button onClick={() => setShowHistoryModal(true)} className="text-center group">
                                 <div className="text-xs text-zinc-500 font-medium group-hover:text-zinc-300">Workouts</div>
                                 <div className="text-xl font-bold text-white">{stats.totalWorkouts}</div>
                             </button>
                             <button onClick={() => setShowFollowModal('followers')} className="text-center group">
                                 <div className="text-xs text-zinc-500 font-medium group-hover:text-zinc-300">Followers</div>
                                 <div className="text-xl font-bold text-white">{MOCK_FOLLOWERS.length}</div>
                             </button>
                             <button onClick={() => setShowFollowModal('following')} className="text-center group">
                                 <div className="text-xs text-zinc-500 font-medium group-hover:text-zinc-300">Following</div>
                                 <div className="text-xl font-bold text-white">{MOCK_FOLLOWING.length}</div>
                             </button>
                         </div>
                     </div>
                 </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 space-y-8">
                
                {/* 2. CHART SECTION */}
                <div className="mt-4">
                    <div className="flex justify-between items-baseline mb-4">
                        <h3 className="text-2xl font-bold text-white">{currentWeekValue} <span className="text-lg font-medium text-zinc-500">this week</span></h3>
                        <button className="text-blue-500 text-sm font-bold flex items-center gap-1">
                            Last 3 months <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="h-56 w-full mb-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} barSize={24}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                <XAxis dataKey="date" stroke="#a1a1aa" fontSize={12} axisLine={false} tickLine={false} dy={10} fontWeight={500} />
                                <Tooltip 
                                    cursor={{fill: 'transparent'}}
                                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey={chartMetric} fill="#3b82f6" radius={[6, 6, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.isCurrent ? '#3b82f6' : '#0ea5e9'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Chart Toggle Pills */}
                    <div className="flex bg-zinc-900 rounded-full p-1.5 max-w-sm mx-auto shadow-inner">
                        <button 
                            onClick={() => setChartMetric('time')}
                            className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${chartMetric === 'time' ? 'bg-blue-600 text-white shadow' : 'text-zinc-500 hover:text-white'}`}
                        >
                            Duration
                        </button>
                        <button 
                            onClick={() => setChartMetric('volume')}
                            className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${chartMetric === 'volume' ? 'bg-blue-600 text-white shadow' : 'text-zinc-500 hover:text-white'}`}
                        >
                            Volume
                        </button>
                        <button 
                            onClick={() => setChartMetric('reps')}
                            className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${chartMetric === 'reps' ? 'bg-blue-600 text-white shadow' : 'text-zinc-500 hover:text-white'}`}
                        >
                            Reps
                        </button>
                    </div>
                </div>

                {/* 3. WEEKLY ANATOMY */}
                <div className="mt-6">
                    <h3 className="text-zinc-400 text-sm font-bold mb-3 uppercase tracking-wide flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Weekly Anatomy
                    </h3>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 h-64 relative overflow-hidden flex items-center justify-center">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
                        <BodyHeatmap muscles={weeklyMuscles} className="h-full w-full" />
                        <div className="absolute bottom-4 right-4 text-xs font-bold text-zinc-500 bg-zinc-950/80 px-2 py-1 rounded-md border border-zinc-800">
                            {weeklyMuscles.length} Areas Hit
                        </div>
                    </div>
                </div>

                {/* 4. DASHBOARD GRID */}
                <div>
                    <h3 className="text-zinc-400 text-sm font-bold mb-3 uppercase tracking-wide">Dashboard</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => onNavigate('analytics')} className="bg-zinc-900 p-5 rounded-2xl flex items-center gap-3 border border-zinc-800 hover:bg-zinc-800 transition-colors shadow-lg">
                            <Activity className="w-6 h-6 text-blue-400" />
                            <span className="text-white font-bold text-base">Statistics</span>
                        </button>
                        <button onClick={() => setShowExerciseLibrary(true)} className="bg-zinc-900 p-5 rounded-2xl flex items-center gap-3 border border-zinc-800 hover:bg-zinc-800 transition-colors shadow-lg">
                            <Dumbbell className="w-6 h-6 text-purple-400" />
                            <span className="text-white font-bold text-base">Exercises</span>
                        </button>
                        <button onClick={() => onNavigate('measure')} className="bg-zinc-900 p-5 rounded-2xl flex items-center gap-3 border border-zinc-800 hover:bg-zinc-800 transition-colors shadow-lg">
                            <Ruler className="w-6 h-6 text-emerald-400" />
                            <span className="text-white font-bold text-base">Measures</span>
                        </button>
                        <button onClick={() => onNavigate('calendar')} className="bg-zinc-900 p-5 rounded-2xl flex items-center gap-3 border border-zinc-800 hover:bg-zinc-800 transition-colors shadow-lg">
                            <Calendar className="w-6 h-6 text-orange-400" />
                            <span className="text-white font-bold text-base">Calendar</span>
                        </button>
                    </div>
                </div>
                
                {/* 5. MY ROUTINES */}
                <div>
                     <h3 className="text-zinc-400 text-sm font-bold mb-3 uppercase tracking-wide flex items-center gap-2">
                         <ClipboardList className="w-4 h-4" /> My Routines
                     </h3>
                     <div className="space-y-3">
                        {routines.map(routine => (
                           <div 
                              key={routine.id}
                              className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-3 flex items-center justify-between group hover:bg-zinc-900 transition-colors"
                           >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shadow-lg" style={{ backgroundColor: routine.color || '#3b82f6' }}>
                                        {routine.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-white font-bold text-sm">{routine.name}</div>
                                        <div className="text-xs text-zinc-500 font-bold">{routine.exercises.length} Exercises</div>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => onEditRoutine(routine)}
                                        className="p-2 bg-zinc-800 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => onDeleteRoutine(routine.id)}
                                        className="p-2 bg-zinc-800 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-zinc-700 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                           </div>
                        ))}
                        {routines.length === 0 && (
                            <div className="text-center py-6 border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-500 text-xs font-bold">
                                No routines created yet.
                            </div>
                        )}
                     </div>
                </div>

                {/* 6. WORKOUTS (Styled List) */}
                <div>
                    <div className="flex items-center justify-between mb-3 mt-6">
                         <h3 className="text-zinc-400 text-sm font-bold uppercase tracking-wide">Recent Workouts</h3>
                         <button onClick={() => setShowHistoryModal(true)} className="text-blue-500 text-sm font-bold hover:text-blue-400">See All</button>
                    </div>
                    <div className="space-y-3">
                        {workouts.slice(0, 3).map(workout => (
                            <div 
                                key={workout.id} 
                                onClick={() => setSelectedWorkout(workout)}
                                className="bg-zinc-900/50 border border-zinc-800 rounded-xl flex items-stretch overflow-hidden hover:bg-zinc-900 transition-colors group cursor-pointer active:scale-[0.98]"
                            >
                                <div className="w-16 bg-blue-600 flex items-center justify-center text-white text-2xl font-black">
                                    {workout.name.charAt(0)}
                                </div>
                                <div className="flex-1 p-3">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="text-xs font-bold text-zinc-500 mb-0.5">{new Date(workout.startTime).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                                            <div className="text-white font-bold text-base">{workout.name}</div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 mt-2">
                                        <div>
                                            <div className="text-[10px] text-zinc-500 font-bold uppercase">Time</div>
                                            <div className="text-sm text-zinc-300 font-bold">{Math.floor(workout.durationSeconds / 60)}h {workout.durationSeconds % 60}m</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-zinc-500 font-bold uppercase">Volume</div>
                                            <div className="text-sm text-zinc-300 font-bold">{workout.volume.toLocaleString()} kg</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-zinc-500 font-bold uppercase">Records</div>
                                            <div className="text-sm text-yellow-500 font-bold flex items-center gap-1">
                                                <Trophy className="w-3 h-3" /> {workout.energyLevel === 'high' ? 'PR' : '-'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 7. SIDE QUESTS */}
                <div>
                    <div className="flex items-center justify-between mb-4 mt-6">
                        <h3 className="text-zinc-400 text-sm font-bold uppercase tracking-wide">Side Quests</h3>
                        <button onClick={() => setShowCustomQuestModal(true)} className="text-blue-500 text-sm font-bold hover:text-blue-400">+ New</button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {allTemplates.slice(0, 4).map(quest => (
                            <div 
                                key={quest.id}
                                className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 text-left hover:border-zinc-700 hover:bg-zinc-800 transition-all group relative overflow-hidden"
                            >
                                <button 
                                    onClick={() => handleActivateQuest(quest)}
                                    className="block w-full text-left"
                                >
                                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform origin-left">{quest.icon}</div>
                                    <div className="text-sm font-bold text-white mb-0.5">{quest.name}</div>
                                    <div className="text-xs font-bold text-zinc-500">{quest.defaultTarget} {quest.unit}</div>
                                </button>
                                
                                {quest.isCustom && (
                                    <button 
                                        onClick={(e) => handleDeleteTemplate(quest.id, e)}
                                        className="absolute top-2 right-2 text-zinc-600 hover:text-red-500 transition-colors p-1"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* --- MODALS --- */}

            {/* Custom Quest Creator */}
            {showCustomQuestModal && (
                <CustomQuestModal 
                    onClose={() => setShowCustomQuestModal(false)}
                    onCreate={handleSaveCustomTemplate}
                />
            )}

            {/* Exercise Library Modal */}
            {showExerciseLibrary && (
                <ExerciseList 
                    onSelect={() => {}} // View only mode basically
                    onClose={() => setShowExerciseLibrary(false)} 
                />
            )}

            {/* Workout Details Modal (Global) */}
            {selectedWorkout && (
                <WorkoutDetailModal 
                    workout={selectedWorkout}
                    onClose={() => setSelectedWorkout(null)}
                />
            )}

            {/* Social Lists Modal */}
            {showFollowModal && (
                <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowFollowModal(null)}>
                    <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
                            <h3 className="font-black italic text-white text-lg uppercase tracking-tighter">
                                {showFollowModal === 'followers' ? 'Followers' : 'Following'}
                            </h3>
                            <button onClick={() => setShowFollowModal(null)} className="p-1 text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-2">
                            {(showFollowModal === 'followers' ? MOCK_FOLLOWERS : MOCK_FOLLOWING).map(person => (
                                <div key={person.id} className="p-4 bg-zinc-800/50 rounded-xl flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center text-2xl">{person.icon}</div>
                                        <div>
                                            <div className="font-bold text-white text-base">{person.name}</div>
                                            <div className="text-xs text-zinc-400 font-bold uppercase">Level {person.level}</div>
                                        </div>
                                    </div>
                                    <button className="px-4 py-1.5 bg-blue-600/20 text-blue-500 text-xs font-bold rounded-full uppercase hover:bg-blue-600/30 transition-colors">View</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Full History Modal */}
            {showHistoryModal && (
                <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowHistoryModal(false)}>
                    <div className="bg-zinc-900 w-full max-w-md h-[80vh] rounded-t-3xl sm:rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-10" onClick={e => e.stopPropagation()}>
                         <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
                            <div className="flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-yellow-500" />
                                <h3 className="font-black italic text-white text-lg uppercase tracking-tighter">ALL WORKOUTS</h3>
                            </div>
                            <button onClick={() => setShowHistoryModal(false)} className="p-1 text-zinc-500 hover:text-white"><X className="w-6 h-6"/></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {workouts.slice().sort((a,b) => b.startTime - a.startTime).map(w => (
                                <div 
                                    key={w.id} 
                                    onClick={() => setSelectedWorkout(w)}
                                    className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl cursor-pointer hover:bg-zinc-900 transition-colors"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <div className="font-bold text-white text-base">{w.name}</div>
                                            <div className="text-xs text-zinc-500 uppercase font-bold">{new Date(w.startTime).toLocaleDateString()}</div>
                                        </div>
                                        <div className="bg-zinc-900 px-3 py-1 rounded-lg text-xs font-mono font-bold text-zinc-400 border border-zinc-800">
                                            {Math.floor(w.durationSeconds / 60)}m
                                        </div>
                                    </div>
                                    <div className="flex gap-6 text-sm font-medium text-zinc-400">
                                        <span>{w.volume.toLocaleString()} kg</span>
                                        <span>{w.exercises?.length || 0} Exercises</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default ProfileView;
