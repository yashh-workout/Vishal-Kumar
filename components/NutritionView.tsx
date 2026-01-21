
import React, { useState, useEffect } from 'react';
import { Plus, ChevronLeft, ChevronRight, Settings, Trash2, Utensils, Lock, Save, X } from 'lucide-react';
import { NutritionDay, NutritionEntry, ProteinPreset } from '../types';
import { getNutritionDay, addNutritionEntry, deleteNutritionEntry, saveNutritionGoal, getNutritionLogs, getLocalDateKey, getProteinPresets, saveProteinPreset, deleteProteinPreset } from '../services/storage';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface NutritionViewProps {
  onClose?: () => void;
  initialDate?: Date;
}

const NutritionView: React.FC<NutritionViewProps> = ({ onClose, initialDate }) => {
    const [date, setDate] = useState(initialDate || new Date());
    const [dayData, setDayData] = useState<NutritionDay | null>(null);
    const [logs, setLogs] = useState<NutritionDay[]>([]);
    const [showGoalModal, setShowGoalModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    
    // Preset State
    const [presets, setPresets] = useState<ProteinPreset[]>([]);
    const [showPresetManager, setShowPresetManager] = useState(false);

    // Initial Load & Date Change
    useEffect(() => {
        loadData();
    }, [date]);

    const loadData = () => {
        const dateKey = getLocalDateKey(date); 
        setDayData(getNutritionDay(dateKey));
        setLogs(getNutritionLogs());
        setPresets(getProteinPresets());
    };

    const handleDeleteEntry = (id: string) => {
        if (!dayData) return;
        deleteNutritionEntry(dayData.dateKey, id);
        loadData();
    };

    const handleQuickAdd = (protein: number, name: string) => {
        if (!dayData) return;
        const entry: NutritionEntry = {
            id: Date.now().toString(),
            name,
            protein,
            calories: protein * 4,
            timestamp: Date.now()
        };
        addNutritionEntry(dayData.dateKey, entry);
        loadData();
    };

    const totalProtein = dayData?.entries?.reduce((sum, e) => sum + e.protein, 0) || 0;
    const progress = Math.min((totalProtein / (dayData?.proteinGoal || 1)) * 100, 100);
    
    const todayKey = getLocalDateKey(new Date());
    const currentKey = getLocalDateKey(date);
    const isToday = todayKey === currentKey;

    const chartData = Array.from({length: 7}).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const k = getLocalDateKey(d);
        const log = logs.find(l => l.dateKey === k);
        return {
            day: d.toLocaleDateString(undefined, {weekday: 'narrow'}),
            protein: log?.entries ? log.entries.reduce((s, e) => s + e.protein, 0) : 0,
            isCurrent: k === currentKey
        };
    });

    const changeDate = (days: number) => {
        const newDate = new Date(date);
        newDate.setDate(date.getDate() + days);
        setDate(newDate);
    };

    const weekDates = Array.from({length: 7}).map((_, i) => {
        const center = new Date(date);
        center.setDate(date.getDate() - 3 + i);
        return center;
    });

    const jumpToToday = () => {
        setDate(new Date());
    };

    return (
        <div className="flex flex-col h-full bg-zinc-950">
             {onClose && (
                <div className="px-4 py-4 bg-zinc-900/90 backdrop-blur-xl border-b border-zinc-800 flex items-center justify-between sticky top-0 z-20">
                    <button 
                      onClick={onClose} 
                      className="flex items-center gap-1 pl-2 pr-3 py-1.5 bg-zinc-800/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-all border border-zinc-700/50 backdrop-blur-md group"
                    >
                      <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                      <span className="text-xs font-bold uppercase tracking-wider">Back</span>
                    </button>
                    
                    <h2 className="text-lg font-black italic text-white tracking-tighter flex items-center gap-2">
                        <Utensils className="w-5 h-5 text-blue-500" /> NUTRITION
                    </h2>
                    
                    <div className="w-16"></div> 
                </div>
             )}

            <div className="p-4 space-y-6 pb-32 flex-1 overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                 {/* Week Strip */}
                 <div className="bg-zinc-900 rounded-3xl p-4 border border-zinc-800 shadow-xl relative overflow-hidden">
                    <div className="flex justify-between items-center mb-4">
                        <button onClick={() => changeDate(-1)} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white"><ChevronLeft className="w-4 h-4"/></button>
                        <div className="text-center">
                            <div className="text-white font-bold text-lg">{date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
                            <div className="flex items-center justify-center gap-2">
                                <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-center gap-1">
                                   {!isToday && <Lock className="w-3 h-3" />}
                                   {isToday ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'long' })}
                                </div>
                                {!isToday && (
                                    <button onClick={jumpToToday} className="text-[10px] bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded-full font-bold uppercase hover:bg-blue-900/50 transition-colors">
                                        Go to Today
                                    </button>
                                )}
                            </div>
                        </div>
                        <button onClick={() => changeDate(1)} disabled={isToday} className={`p-2 bg-zinc-800 rounded-full ${isToday ? 'opacity-30 cursor-not-allowed text-zinc-600' : 'text-zinc-400 hover:text-white'}`}><ChevronRight className="w-4 h-4"/></button>
                    </div>

                    <div className="flex justify-between items-center gap-1">
                        {weekDates.map((d, i) => {
                            const dKey = getLocalDateKey(d);
                            const isSelected = dKey === currentKey;
                            const isTodayDate = dKey === todayKey;
                            return (
                                <button 
                                    key={i}
                                    onClick={() => setDate(d)}
                                    className={`flex flex-col items-center justify-center flex-1 py-2 rounded-xl transition-all ${isSelected ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'bg-transparent text-zinc-500 hover:bg-zinc-800'}`}
                                >
                                    <span className="text-[10px] font-bold uppercase">{d.toLocaleDateString(undefined, {weekday: 'narrow'})}</span>
                                    <span className={`text-sm font-bold ${isTodayDate && !isSelected ? 'text-blue-500' : ''}`}>{d.getDate()}</span>
                                </button>
                            );
                        })}
                    </div>
                 </div>

                 {/* Main Dashboard */}
                 <div className="relative flex flex-col items-center justify-center py-4">
                     {/* Progress Ring */}
                     <div className="relative w-64 h-64">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="128" cy="128" r="110" stroke="#18181b" strokeWidth="12" fill="transparent" />
                            <circle 
                                cx="128" cy="128" r="110" 
                                stroke={isToday ? "#3b82f6" : "#71717a"} 
                                strokeWidth="12" 
                                fill="transparent" 
                                strokeDasharray={2 * Math.PI * 110}
                                strokeDashoffset={2 * Math.PI * 110 * (1 - progress / 100)}
                                strokeLinecap="round"
                                className="transition-all duration-1000 ease-out"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Total Protein</div>
                            <div className="text-6xl font-black text-white tracking-tighter leading-none">{totalProtein}</div>
                            <div className="text-zinc-400 font-medium text-sm mt-1">/ {dayData?.proteinGoal}g</div>
                        </div>
                     </div>

                     <button 
                        onClick={() => setShowGoalModal(true)}
                        className="absolute top-4 right-4 p-2 text-zinc-600 hover:text-white transition-colors"
                    >
                         <Settings className="w-5 h-5" />
                     </button>
                 </div>

                 {/* Chart */}
                 <div className="h-32 w-full px-2">
                     <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                         <BarChart data={chartData}>
                             <Bar dataKey="protein" radius={[4,4,4,4]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.isCurrent ? '#3b82f6' : '#27272a'} />
                                ))}
                             </Bar>
                             <Tooltip cursor={{fill: 'transparent'}} contentStyle={{backgroundColor: '#18181b', borderRadius: '8px', border: '1px solid #27272a'}} itemStyle={{color: '#fff'}} />
                         </BarChart>
                     </ResponsiveContainer>
                 </div>

                 {/* Custom Presets Grid */}
                 <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Quick Add</label>
                        <button 
                            onClick={() => setShowPresetManager(true)} 
                            className="text-[10px] font-bold text-blue-500 uppercase tracking-widest hover:text-white transition-colors"
                        >
                            Manage Presets
                        </button>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {presets.map(preset => (
                            <button 
                                key={preset.id}
                                onClick={() => handleQuickAdd(preset.protein, preset.name)} 
                                className="bg-zinc-900 border border-zinc-800 p-3 rounded-2xl flex flex-col items-center gap-2 hover:bg-zinc-800 transition-colors active:scale-95 group relative overflow-hidden"
                            >
                                <div className="text-2xl mb-1 drop-shadow-md group-hover:scale-110 transition-transform">
                                    {preset.icon}
                                </div>
                                <span className="text-[10px] font-bold text-zinc-400 group-hover:text-white uppercase truncate w-full text-center">{preset.name}</span>
                                <span className="text-xs font-bold text-blue-500">+{preset.protein}g</span>
                            </button>
                        ))}
                        
                        {/* Always show custom add button */}
                        <button onClick={() => setShowAddModal(true)} className="bg-zinc-900 border border-zinc-800 border-dashed hover:border-blue-500/50 p-3 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-zinc-900/80 transition-colors active:scale-95 group">
                            <Plus className="w-8 h-8 text-zinc-600 group-hover:text-blue-500 transition-colors" />
                            <span className="text-[10px] font-bold text-zinc-500 group-hover:text-blue-500 uppercase">Custom Log</span>
                        </button>
                    </div>
                 </div>

                 {/* Recent Logs List */}
                 <div className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden">
                     <div className="px-5 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                         <h3 className="font-bold text-white text-sm uppercase tracking-wide">Entries Log</h3>
                         <span className="text-xs text-zinc-500 font-mono">{dayData?.entries?.length || 0} items</span>
                     </div>
                     <div className="divide-y divide-zinc-800">
                         {(!dayData?.entries || dayData.entries.length === 0) ? (
                             <div className="p-8 text-center text-zinc-600 text-xs font-medium">No entries for this day.</div>
                         ) : (
                             dayData.entries.slice().reverse().map(entry => (
                                 <div key={entry.id} className="p-4 flex items-center justify-between hover:bg-zinc-800/30 transition-colors group">
                                     <div className="flex items-center gap-3">
                                         <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                         <span className="font-bold text-zinc-200 text-sm">{entry.name}</span>
                                     </div>
                                     <div className="flex items-center gap-4">
                                         <span className="font-mono font-bold text-blue-400 text-sm">+{entry.protein}g</span>
                                         <button 
                                            onClick={() => handleDeleteEntry(entry.id)}
                                            className="text-zinc-700 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                     </div>
                                 </div>
                             ))
                         )}
                     </div>
                 </div>
            </div>

             {/* Add Modal */}
             {showAddModal && (
                 <AddEntryModal onClose={() => setShowAddModal(false)} onAdd={(p, n) => { handleQuickAdd(p, n); setShowAddModal(false); }} />
             )}
             
             {/* Goal Modal */}
             {showGoalModal && (
                 <GoalModal 
                    current={dayData?.proteinGoal || 180} 
                    onClose={() => setShowGoalModal(false)} 
                    onSave={(g) => {
                        saveNutritionGoal(g);
                        loadData();
                        setShowGoalModal(false);
                    }} 
                 />
             )}

             {/* Preset Manager Modal */}
             {showPresetManager && (
                 <PresetManagerModal 
                    presets={presets}
                    onClose={() => { setShowPresetManager(false); loadData(); }}
                    onSave={(p) => { saveProteinPreset(p); loadData(); }}
                    onDelete={(id) => { deleteProteinPreset(id); loadData(); }}
                 />
             )}
        </div>
    );
};

// --- SUB-COMPONENTS ---

const AddEntryModal = ({ onClose, onAdd }: { onClose: () => void, onAdd: (p: number, n: string) => void }) => {
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');

    return (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 p-6 shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                <h3 className="text-lg font-black italic text-white mb-6">ADD ENTRY</h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 block">Food Name</label>
                        <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none" placeholder="e.g. Greek Yogurt" autoFocus />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 block">Protein (g)</label>
                        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white font-bold text-lg focus:border-blue-500 outline-none" placeholder="0" />
                    </div>
                    <button 
                        onClick={() => {
                            if(name && amount) onAdd(parseFloat(amount), name);
                        }}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg mt-2"
                    >
                        Add Entry
                    </button>
                </div>
            </div>
        </div>
    );
};

const GoalModal = ({ current, onClose, onSave }: { current: number, onClose: () => void, onSave: (g: number) => void }) => {
    const [val, setVal] = useState(current.toString());
    return (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 p-6 shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                <h3 className="text-lg font-black italic text-white mb-6">SET GOAL</h3>
                <div className="space-y-4">
                    <div>
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 block">Daily Target (g)</label>
                        <input type="number" value={val} onChange={e => setVal(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white font-bold text-lg focus:border-blue-500 outline-none" />
                    </div>
                    <button onClick={() => onSave(parseInt(val))} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg mt-2">
                        Update Goal
                    </button>
                </div>
            </div>
        </div>
    );
};

const PresetManagerModal = ({ presets, onClose, onSave, onDelete }: { presets: ProteinPreset[], onClose: () => void, onSave: (p: ProteinPreset) => void, onDelete: (id: string) => void }) => {
    const [name, setName] = useState('');
    const [protein, setProtein] = useState('');
    const [icon, setIcon] = useState('🥩');

    const handleCreate = () => {
        if (name && protein) {
            onSave({
                id: Date.now().toString(),
                name,
                protein: parseFloat(protein),
                icon
            });
            setName('');
            setProtein('');
        }
    };

    const icons = ['🥩','🍗','🥚','🥛','🥘','🐟','🥜','🥣','🌯'];

    return (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 p-6 shadow-2xl relative flex flex-col max-h-[85vh]">
                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                <h3 className="text-lg font-black italic text-white mb-6">MANAGE PRESETS</h3>
                
                <div className="space-y-4 mb-6 border-b border-zinc-800 pb-6">
                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Create New</h4>
                    <div className="grid grid-cols-4 gap-2">
                         <div className="col-span-4 flex gap-2 overflow-x-auto pb-2">
                             {icons.map(ic => (
                                 <button key={ic} onClick={() => setIcon(ic)} className={`w-10 h-10 rounded-lg text-2xl flex items-center justify-center flex-shrink-0 ${icon === ic ? 'bg-blue-600' : 'bg-zinc-800'}`}>{ic}</button>
                             ))}
                         </div>
                    </div>
                    <div>
                        <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none mb-2" placeholder="Name (e.g. Tuna Can)" />
                        <div className="flex gap-2">
                            <input type="number" value={protein} onChange={e => setProtein(e.target.value)} className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none" placeholder="Protein (g)" />
                            <button onClick={handleCreate} disabled={!name || !protein} className="bg-white text-black font-bold px-6 rounded-xl hover:bg-zinc-200 disabled:opacity-50">Add</button>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2">
                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Your Presets</h4>
                    {presets.map(p => (
                        <div key={p.id} className="flex justify-between items-center bg-zinc-800/50 p-3 rounded-xl border border-zinc-800">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">{p.icon}</span>
                                <div>
                                    <div className="text-sm font-bold text-white">{p.name}</div>
                                    <div className="text-xs font-bold text-blue-500">+{p.protein}g</div>
                                </div>
                            </div>
                            <button onClick={() => onDelete(p.id)} className="text-zinc-600 hover:text-red-500 p-2"><Trash2 className="w-4 h-4" /></button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NutritionView;
