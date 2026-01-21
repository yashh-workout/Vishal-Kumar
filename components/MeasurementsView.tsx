import React, { useState, useEffect } from 'react';
import { X, Plus, Scale, Ruler, Activity, Save, Trash2, Minus, ChevronDown, ChevronUp, Dumbbell, Utensils, ChevronLeft } from 'lucide-react';
import { getMeasurements, saveMeasurement, deleteMeasurement } from '../services/storage';
import { MeasurementLog } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface MeasurementsViewProps {
    onClose: () => void;
}

// Configuration for body parts
const BODY_PART_CONFIG = [
    { id: 'neck', label: 'Neck', hasSides: false },
    { id: 'shoulders', label: 'Shoulders', hasSides: false },
    { id: 'chest', label: 'Chest', hasSides: false },
    { id: 'biceps', label: 'Biceps', hasSides: true },
    { id: 'forearms', label: 'Forearms', hasSides: true },
    { id: 'waist', label: 'Waist', hasSides: false },
    { id: 'hips', label: 'Hips', hasSides: false },
    { id: 'thighs', label: 'Thighs', hasSides: true },
    { id: 'calves', label: 'Calves', hasSides: true },
];

const MeasurementsView: React.FC<MeasurementsViewProps> = ({ onClose }) => {
    // Pure Body Tracker View - No Tabs
    return (
        <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col animate-in slide-in-from-bottom-10 duration-300 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-4 bg-zinc-900/90 backdrop-blur-xl border-b border-zinc-800 flex items-center justify-between sticky top-0 z-20">
                <button 
                  onClick={onClose} 
                  className="flex items-center gap-1 pl-2 pr-3 py-1.5 bg-zinc-800/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-all border border-zinc-700/50 backdrop-blur-md group"
                >
                  <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                  <span className="text-xs font-bold uppercase tracking-wider">Back</span>
                </button>
                
                <h2 className="text-lg font-black italic text-white tracking-tighter flex items-center gap-2">
                    <Scale className="w-5 h-5 text-blue-500" /> BODY TRACKER
                </h2>
                
                <div className="w-16"></div> {/* Spacer for alignment */}
            </div>

            <div className="flex-1 overflow-y-auto">
                <BodyTrackerView />
            </div>
        </div>
    );
};

const BodyTrackerView = () => {
    const [logs, setLogs] = useState<MeasurementLog[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [chartMode, setChartMode] = useState<'weight' | 'bodyFat'>('weight');

    useEffect(() => {
        setLogs(getMeasurements());
    }, []);

    const handleDelete = (id: string) => {
        if (confirm("Delete this entry?")) {
            deleteMeasurement(id);
            setLogs(getMeasurements());
        }
    };

    const latest: Partial<MeasurementLog> = logs[0] || {};
    const previous: Partial<MeasurementLog> = logs[1] || {};

    const getTrend = (key: keyof MeasurementLog) => {
        const current = latest[key] as number | undefined;
        const prev = previous[key] as number | undefined;
        
        if (current === undefined || prev === undefined || typeof current !== 'number' || typeof prev !== 'number') return null;
        
        const diff = current - prev;
        if (Math.abs(diff) < 0.1) return { icon: <Minus className="w-3 h-3" />, color: 'text-zinc-500', val: '0' };
        
        const isPositive = diff > 0;
        
        // Logic for "Good":
        // For Muscles: Increase (+) is Good (Green)
        // For Weight/Waist/BodyFat: Decrease (-) is Good (Green)
        let isGood = isPositive;
        if (key === 'weight' || key === 'bodyFatPercentage' || key === 'waist') {
            isGood = !isPositive;
        }

        const color = isGood ? 'text-emerald-500' : 'text-red-500';
        const Icon = isPositive ? ChevronUp : ChevronDown;

        return {
            icon: <Icon className={`w-3 h-3 ${color}`} strokeWidth={3} />,
            color: color,
            val: Math.abs(diff).toFixed(1)
        };
    };

    const chartData = logs.slice().reverse().map(l => ({
        date: new Date(l.date).toLocaleDateString(undefined, {month:'short', day:'numeric'}),
        weight: l.weight,
        bodyFat: l.bodyFatPercentage
    }));

    // Cache trends for main metrics
    const weightTrend = getTrend('weight');
    const fatTrend = getTrend('bodyFatPercentage');

    return (
        <div className="p-4 pb-32 space-y-6">
            <div className="flex justify-end -mt-2 mb-2">
                <button 
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-full text-blue-500 text-xs font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all"
                >
                    <Plus className="w-4 h-4" /> Log Body Stats
                </button>
            </div>

            {/* Main Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
                {/* Weight Card */}
                <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-600/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
                    <div className="flex justify-between items-start mb-2">
                            <div className="p-2 bg-blue-900/20 rounded-lg text-blue-500"><Scale className="w-5 h-5" /></div>
                            {weightTrend && (
                                <div className={`flex items-center gap-0.5 text-xs font-bold ${weightTrend.color} bg-black/40 px-2 py-1 rounded-full border border-white/5`}>
                                    {weightTrend.icon} {weightTrend.val}
                                </div>
                            )}
                    </div>
                    <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Weight</div>
                    <div className="text-3xl font-black text-white tracking-tight">
                        {latest.weight ? latest.weight : '--'} <span className="text-sm font-medium text-zinc-500">kg</span>
                    </div>
                </div>

                {/* Body Fat Card */}
                <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-600/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
                        <div className="flex justify-between items-start mb-2">
                            <div className="p-2 bg-emerald-900/20 rounded-lg text-emerald-500"><Activity className="w-5 h-5" /></div>
                            {fatTrend && (
                                <div className={`flex items-center gap-0.5 text-xs font-bold ${fatTrend.color} bg-black/40 px-2 py-1 rounded-full border border-white/5`}>
                                    {fatTrend.icon} {fatTrend.val}
                                </div>
                            )}
                    </div>
                    <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Body Fat</div>
                    <div className="text-3xl font-black text-white tracking-tight">
                        {latest.bodyFatPercentage ? latest.bodyFatPercentage : '--'} <span className="text-sm font-medium text-zinc-500">%</span>
                    </div>
                </div>
            </div>

            {/* Chart Section */}
            {logs.length > 1 && (
                <div className="bg-zinc-900 p-5 rounded-3xl border border-zinc-800 shadow-lg">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Progress</h3>
                        <div className="flex bg-zinc-800 rounded-lg p-0.5">
                            <button 
                                onClick={() => setChartMode('weight')}
                                className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${chartMode === 'weight' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                Weight
                            </button>
                            <button 
                                onClick={() => setChartMode('bodyFat')}
                                className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${chartMode === 'bodyFat' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                Body Fat
                            </button>
                        </div>
                    </div>
                    <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={chartMode === 'weight' ? '#3b82f6' : '#10b981'} stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor={chartMode === 'weight' ? '#3b82f6' : '#10b981'} stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                <XAxis dataKey="date" stroke="#52525b" fontSize={10} axisLine={false} tickLine={false} dy={10} />
                                <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey={chartMode} 
                                    stroke={chartMode === 'weight' ? '#3b82f6' : '#10b981'} 
                                    strokeWidth={3}
                                    fillOpacity={1} 
                                    fill="url(#colorVal)" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Muscle Measurements Grid */}
            <div>
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 pl-2 flex items-center gap-2">
                    <Ruler className="w-4 h-4" /> Measurements (cm)
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                    {BODY_PART_CONFIG.map(part => {
                        if (part.hasSides) {
                            const valL = latest[`${part.id}Left` as keyof MeasurementLog];
                            const valR = latest[`${part.id}Right` as keyof MeasurementLog];
                            
                            const trendL = getTrend(`${part.id}Left` as keyof MeasurementLog);
                            const trendR = getTrend(`${part.id}Right` as keyof MeasurementLog);

                            return (
                                <div key={part.id} className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col gap-2 group hover:bg-zinc-800/80 transition-colors">
                                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{part.label}</div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-6">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-zinc-500 font-bold">LEFT</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl font-bold text-zinc-200">{valL || '--'}</span>
                                                    {trendL && (
                                                        <div className={`text-[10px] font-bold ${trendL.color} flex items-center`}>
                                                            {trendL.icon} {trendL.val}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="w-px h-8 bg-zinc-800"></div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-zinc-500 font-bold">RIGHT</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl font-bold text-zinc-200">{valR || '--'}</span>
                                                    {trendR && (
                                                        <div className={`text-[10px] font-bold ${trendR.color} flex items-center`}>
                                                            {trendR.icon} {trendR.val}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        } else {
                            // Single measurement
                            const val = latest[part.id as keyof MeasurementLog];
                            const trend = getTrend(part.id as keyof MeasurementLog);

                            return (
                                <div key={part.id} className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex justify-between items-center group hover:bg-zinc-800/80 transition-colors">
                                    <div>
                                        <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">{part.label}</div>
                                        <div className="text-xl font-bold text-zinc-200">{val || '--'}</div>
                                    </div>
                                    {trend && (
                                        <div className={`text-xs font-bold ${trend.color} bg-black/40 px-2 py-1 rounded-full border border-white/5 flex items-center gap-0.5 shadow-sm`}>
                                            {trend.icon} {trend.val}
                                        </div>
                                    )}
                                </div>
                            );
                        }
                    })}
                    </div>
            </div>

            {/* Add Measurement Modal */}
            {showAddModal && (
                <AddMeasurementModal 
                    onClose={() => setShowAddModal(false)}
                    onSave={(log) => {
                        saveMeasurement(log);
                        setLogs(getMeasurements());
                        setShowAddModal(false);
                    }}
                />
            )}
        </div>
    );
};

const AddMeasurementModal = ({ onClose, onSave }: { onClose: () => void, onSave: (l: MeasurementLog) => void }) => {
    // Explicitly typing date as string
    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0] || '');
    const [weight, setWeight] = useState('');
    const [bodyFat, setBodyFat] = useState('');
    const [measurements, setMeasurements] = useState<Record<string, string>>({});

    const handleSave = () => {
        const dynamicFields: Record<string, number> = {};
        Object.entries(measurements).forEach(([key, val]) => {
            if (val) {
                 // Explicitly cast val to string to satisfy type checker if inferred as unknown
                 dynamicFields[key] = parseFloat(val as string);
            }
        });

        const log: MeasurementLog = {
            id: Date.now().toString(),
            date: new Date(date).getTime(),
            weight: weight ? parseFloat(weight) : undefined,
            bodyFatPercentage: bodyFat ? parseFloat(bodyFat) : undefined,
            ...dynamicFields
        } as MeasurementLog;
        
        onSave(log);
    };

    return (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center animate-in fade-in duration-200">
             <div className="bg-zinc-900 w-full sm:max-w-md h-[90vh] sm:h-[80vh] sm:rounded-3xl rounded-t-3xl border border-zinc-800 flex flex-col shadow-2xl animate-in slide-in-from-bottom-10 overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="px-5 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 sticky top-0 z-10">
                    <h3 className="font-bold text-white">Log Measurements</h3>
                    <button onClick={onClose} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white"><X className="w-5 h-5"/></button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                    <div>
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Date</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Weight (kg)</label>
                            <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="0.0" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white font-bold text-lg focus:border-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Body Fat (%)</label>
                            <input type="number" value={bodyFat} onChange={e => setBodyFat(e.target.value)} placeholder="0.0" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white font-bold text-lg focus:border-blue-500 outline-none" />
                        </div>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-2"><Ruler className="w-4 h-4 text-blue-500" /> Body Parts (cm)</h4>
                        <div className="space-y-4">
                            {BODY_PART_CONFIG.map(part => {
                                if (part.hasSides) {
                                    return (
                                        <div key={part.id} className="bg-zinc-800/30 rounded-xl border border-zinc-800/50 p-3">
                                            <div className="text-xs font-bold text-zinc-300 mb-2">{part.label}</div>
                                            <div className="flex gap-3">
                                                <div className="flex-1">
                                                    <label className="text-[9px] font-bold text-zinc-500 uppercase mb-1 block">Left</label>
                                                    <input 
                                                        type="number" 
                                                        placeholder="-" 
                                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-center text-white font-bold outline-none focus:border-blue-500"
                                                        value={measurements[`${part.id}Left`] || ''}
                                                        onChange={(e) => setMeasurements({...measurements, [`${part.id}Left`]: e.target.value})}
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="text-[9px] font-bold text-zinc-500 uppercase mb-1 block">Right</label>
                                                    <input 
                                                        type="number" 
                                                        placeholder="-" 
                                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-center text-white font-bold outline-none focus:border-blue-500"
                                                        value={measurements[`${part.id}Right`] || ''}
                                                        onChange={(e) => setMeasurements({...measurements, [`${part.id}Right`]: e.target.value})}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                } else {
                                    return (
                                        <div key={part.id} className="flex items-center justify-between p-3 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
                                            <span className="text-sm font-medium text-zinc-300">{part.label}</span>
                                            <input 
                                                type="number" 
                                                placeholder="-" 
                                                className="w-20 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-right text-white font-bold outline-none focus:border-blue-500"
                                                value={measurements[part.id] || ''}
                                                onChange={(e) => setMeasurements({...measurements, [part.id]: e.target.value})}
                                            />
                                        </div>
                                    );
                                }
                            })}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-zinc-800 bg-zinc-900 pb-safe">
                    <button onClick={handleSave} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                        <Save className="w-5 h-5" /> Save Log
                    </button>
                </div>
             </div>
        </div>
    );
};

export default MeasurementsView;