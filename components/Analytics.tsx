
import React, { useState, useMemo } from 'react';
import { WorkoutSession, Exercise } from '../types';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, Cell 
} from 'recharts';
import { TrendingUp, Activity, Timer, Calendar, Trophy, Dumbbell, Target, ArrowUpRight, ChevronDown } from 'lucide-react';
import { getExercises } from '../services/storage';

interface AnalyticsProps {
  workouts: WorkoutSession[];
}

// Helper: Epley Formula for 1RM
const calculate1RM = (weight: number, reps: number) => {
    if (reps === 1) return weight;
    return Math.round(weight * (1 + reps / 30));
};

const Analytics: React.FC<AnalyticsProps> = ({ workouts }) => {
  const allExercises = getExercises();
  const [timeRange, setTimeRange] = useState<'1M' | '3M' | '6M' | 'YTD' | 'ALL'>('3M');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(allExercises[0]?.id || '');

  // --- FILTER DATA BY TIME ---
  const filteredWorkouts = useMemo(() => {
    const now = new Date();
    let cutoff = new Date();
    
    switch (timeRange) {
        case '1M': cutoff.setMonth(now.getMonth() - 1); break;
        case '3M': cutoff.setMonth(now.getMonth() - 3); break;
        case '6M': cutoff.setMonth(now.getMonth() - 6); break;
        case 'YTD': cutoff = new Date(now.getFullYear(), 0, 1); break;
        case 'ALL': cutoff = new Date(0); break;
    }

    return workouts?.filter(w => w.startTime >= cutoff.getTime()).sort((a,b) => a.startTime - b.startTime) || [];
  }, [workouts, timeRange]);

  // --- 1. STRENGTH PROGRESSION (1RM) ---
  const strengthData = useMemo(() => {
     if (!selectedExerciseId) return [];
     
     const data: { date: string; maxWeight: number; est1rm: number; rawDate: number }[] = [];

     filteredWorkouts.forEach(w => {
         const exerciseData = w.exercises?.find(e => e.exerciseId === selectedExerciseId);
         if (exerciseData) {
             let max1RM = 0;
             let maxW = 0;
             exerciseData.sets?.forEach(s => {
                 if (s.completed) {
                     const wVal = parseFloat(s.weight.toString()) || 0;
                     const rVal = parseFloat(s.reps.toString()) || 0;
                     if (wVal > 0 && rVal > 0) {
                         const rm = calculate1RM(wVal, rVal);
                         if (rm > max1RM) max1RM = rm;
                         if (wVal > maxW) maxW = wVal;
                     }
                 }
             });
             
             if (max1RM > 0) {
                 data.push({
                     date: new Date(w.startTime).toLocaleDateString(undefined, {month:'short', day:'numeric'}),
                     rawDate: w.startTime,
                     maxWeight: maxW,
                     est1rm: max1RM
                 });
             }
         }
     });

     return data;
  }, [filteredWorkouts, selectedExerciseId]);

  // --- 2. MUSCLE RADAR (UPDATED FOR SPECIFIC BACK MUSCLES) ---
  const muscleRadarData = useMemo(() => {
      const counts: Record<string, number> = {};
      const muscleGroups = ['Chest', 'Lats', 'Traps', 'Legs', 'Shoulders', 'Arms', 'Core'];
      
      // Initialize
      muscleGroups.forEach(m => counts[m] = 0);

      filteredWorkouts.forEach(w => {
          w.exercises?.forEach(we => {
              const def = allExercises.find(e => e.id === we.exerciseId);
              if (def) {
                  const sets = we.sets?.filter(s => s.completed)?.length || 0;
                  
                  // Map specific definitions to Radar Categories
                  let group = def.muscleGroup as string;
                  if (group === 'Upper Back' || group === 'Lower Back') group = 'Lats'; // Simplify for Chart
                  
                  if (muscleGroups.includes(group)) {
                      counts[group] += sets;
                  }
                  
                  if (def.secondaryMuscles) {
                      def.secondaryMuscles.forEach(m => {
                          let secGroup = m as string;
                          if (secGroup === 'Upper Back' || secGroup === 'Lower Back') secGroup = 'Lats';
                          if (muscleGroups.includes(secGroup)) {
                              counts[secGroup] += sets;
                          }
                      });
                  }
              }
          });
      });

      // Normalize to 100 for chart
      const maxVal = Math.max(...Object.values(counts), 1);
      return muscleGroups.map(m => ({
          subject: m,
          A: Math.round((counts[m] / maxVal) * 100),
          fullMark: 100
      }));
  }, [filteredWorkouts, allExercises]);

  // --- 3. VOLUME TREND ---
  const volumeData = useMemo(() => {
      return filteredWorkouts.map(w => ({
          date: new Date(w.startTime).toLocaleDateString(undefined, {month:'short', day:'numeric'}),
          volume: w.volume
      }));
  }, [filteredWorkouts]);

  // --- 4. CONSISTENCY HEATMAP (Last 90 Days) ---
  const consistencyData = useMemo(() => {
      const days = [];
      const today = new Date();
      // Generate last 90 days
      for(let i = 89; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const dateStr = d.toLocaleDateString();
          
          // Find workout count on this day
          const count = workouts?.filter(w => new Date(w.startTime).toLocaleDateString() === dateStr)?.length || 0;
          
          // Intensity level 0-4
          let level = 0;
          if (count >= 2) level = 4;
          else if (count === 1) level = 3;
          
          days.push({ date: d, level });
      }
      return days;
  }, [workouts]);

  // --- 5. PERSONAL RECORDS (Big 3 + Selected) ---
  const personalRecords = useMemo(() => {
      const getPR = (exNamePart: string) => {
          let max = 0;
          workouts?.forEach(w => {
              w.exercises?.forEach(we => {
                  const def = allExercises.find(e => e.id === we.exerciseId);
                  if (def && def.name.toLowerCase().includes(exNamePart.toLowerCase())) {
                      we.sets?.forEach(s => {
                          const wVal = parseFloat(s.weight.toString()) || 0;
                          if (wVal > max) max = wVal;
                      });
                  }
              });
          });
          return max;
      };

      return [
          { name: 'Bench Press', weight: getPR('Bench Press') },
          { name: 'Squat', weight: getPR('Squat') },
          { name: 'Deadlift', weight: getPR('Deadlift') },
          { name: 'Overhead Press', weight: getPR('Overhead Press') }
      ];
  }, [workouts, allExercises]);


  // Helper styles
  const chartConfig = {
      bg: '#18181b', // zinc-900
      stroke: '#3b82f6', // blue-500
      grid: '#27272a', // zinc-800
      text: '#71717a' // zinc-500
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER & FILTERS */}
      <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between">
              <h2 className="text-xl font-black italic text-white tracking-tighter flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500" /> ANALYTICS
              </h2>
              <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800">
                  {['1M', '3M', '6M', 'YTD', 'ALL'].map((r) => (
                      <button
                        key={r}
                        onClick={() => setTimeRange(r as any)}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${timeRange === r ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                      >
                          {r}
                      </button>
                  ))}
              </div>
          </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-3 opacity-10"><Dumbbell className="w-12 h-12 text-blue-500" /></div>
             <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Total Volume</div>
             <div className="text-2xl font-black text-white">{filteredWorkouts.reduce((a,b) => a + b.volume, 0).toLocaleString()} <span className="text-xs text-zinc-600 font-medium">kg</span></div>
          </div>
          <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-3 opacity-10"><Timer className="w-12 h-12 text-emerald-500" /></div>
             <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Time Spent</div>
             <div className="text-2xl font-black text-white">{(filteredWorkouts.reduce((a,b) => a + b.durationSeconds, 0) / 3600).toFixed(1)} <span className="text-xs text-zinc-600 font-medium">hrs</span></div>
          </div>
          <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 shadow-lg relative overflow-hidden col-span-2">
              <div className="flex justify-between items-center">
                  <div>
                      <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Total Workouts</div>
                      <div className="text-3xl font-black text-white">{filteredWorkouts.length} <span className="text-sm font-medium text-zinc-600">sessions</span></div>
                  </div>
                  <div className="h-full flex items-end gap-1 px-4">
                       {/* Mini visual representation of consistency */}
                       {consistencyData.slice(-14).map((d, i) => (
                           <div key={i} className={`w-2 rounded-full ${d.level > 0 ? 'bg-blue-500' : 'bg-zinc-800'}`} style={{height: d.level > 0 ? '20px' : '4px'}}></div>
                       ))}
                  </div>
              </div>
          </div>
      </div>

      {/* 1. STRENGTH PROGRESSION CHART */}
      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
              <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-500" /> Strength Curve
                  </h3>
                  <p className="text-[10px] text-zinc-500 mt-1">Estimated 1 Rep Max (1RM)</p>
              </div>
              
              {/* Exercise Selector */}
              <div className="relative">
                  <select 
                    value={selectedExerciseId} 
                    onChange={e => setSelectedExerciseId(e.target.value)}
                    className="bg-black/30 text-white text-xs font-bold py-2 pl-3 pr-8 rounded-lg border border-zinc-700 outline-none appearance-none max-w-[150px] truncate"
                  >
                      {allExercises.map(ex => (
                          <option key={ex.id} value={ex.id}>{ex.name}</option>
                      ))}
                  </select>
                  <ChevronDown className="w-3 h-3 text-zinc-500 absolute right-2 top-3 pointer-events-none" />
              </div>
          </div>

          <div className="h-64 w-full">
              {strengthData.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <AreaChart data={strengthData}>
                          <defs>
                              <linearGradient id="color1rm" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                              </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.grid} vertical={false} />
                          <XAxis dataKey="date" stroke={chartConfig.text} fontSize={10} tickLine={false} axisLine={false} dy={10} minTickGap={30} />
                          <YAxis stroke={chartConfig.text} fontSize={10} tickLine={false} axisLine={false} domain={['dataMin - 5', 'auto']} width={30} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff', fontSize: '12px' }}
                            formatter={(val: number) => [`${val} kg`, 'Est. 1RM']}
                            labelStyle={{ color: '#71717a', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 'bold' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="est1rm" 
                            stroke="#3b82f6" 
                            strokeWidth={3} 
                            fillOpacity={1} 
                            fill="url(#color1rm)" 
                            activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }}
                          />
                      </AreaChart>
                  </ResponsiveContainer>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-600">
                      <Activity className="w-8 h-8 mb-2 opacity-20" />
                      <p className="text-xs font-bold">Not enough data points.</p>
                      <p className="text-[10px]">Log at least 2 workouts with this exercise.</p>
                  </div>
              )}
          </div>
      </div>

      {/* 2. RADAR & VOLUME SPLIT */}
      <div className="grid grid-cols-1 gap-6">
          
          {/* Muscle Balance Radar */}
          <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-5 shadow-xl relative overflow-hidden">
               <div className="flex justify-between items-start mb-2 relative z-10">
                   <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Target className="w-4 h-4 text-purple-500" /> Muscle Balance
                   </h3>
               </div>
               <div className="h-64 w-full relative z-10">
                   <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                       <RadarChart cx="50%" cy="50%" outerRadius="70%" data={muscleRadarData}>
                           <PolarGrid stroke="#3f3f46" />
                           <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 10, fontWeight: 'bold' }} />
                           <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                           <Radar
                                name="Focus"
                                dataKey="A"
                                stroke="#8b5cf6"
                                strokeWidth={2}
                                fill="#8b5cf6"
                                fillOpacity={0.5}
                           />
                           <Tooltip 
                                contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                                itemStyle={{ color: '#fff' }}
                           />
                       </RadarChart>
                   </ResponsiveContainer>
               </div>
               {/* Background Accent */}
               <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
          </div>

          {/* Volume Trend Bar Chart */}
          <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-5 shadow-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-6">
                  <ArrowUpRight className="w-4 h-4 text-emerald-500" /> Volume Load
              </h3>
              <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <BarChart data={volumeData}>
                          <XAxis dataKey="date" stroke={chartConfig.text} fontSize={10} tickLine={false} axisLine={false} dy={10} />
                          <Tooltip 
                            cursor={{fill: '#27272a', radius: 4}}
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                          <Bar dataKey="volume" radius={[4, 4, 4, 4]}>
                                {volumeData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === volumeData.length - 1 ? '#10b981' : '#3f3f46'} />
                                ))}
                          </Bar>
                      </BarChart>
                  </ResponsiveContainer>
              </div>
          </div>
      </div>

      {/* 3. PERSONAL RECORDS WALL */}
      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-5 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Personal Records</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
              {personalRecords.map(pr => (
                  <div key={pr.name} className="bg-black/30 rounded-xl p-3 border border-zinc-800 flex flex-col items-center text-center">
                      <div className="text-[10px] text-zinc-500 font-bold uppercase mb-1">{pr.name}</div>
                      <div className="text-lg font-black text-white">{pr.weight > 0 ? pr.weight : '--'} <span className="text-xs font-medium text-zinc-600">kg</span></div>
                  </div>
              ))}
          </div>
      </div>

      {/* 4. CONSISTENCY GRID (Last 90 Days) */}
      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-5 shadow-xl">
           <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-orange-500" /> Consistency (90 Days)
           </h3>
           <div className="flex flex-wrap gap-1 justify-center">
               {consistencyData.map((d, i) => {
                   let bg = 'bg-zinc-800/50';
                   if (d.level === 3) bg = 'bg-blue-600/60';
                   if (d.level === 4) bg = 'bg-blue-500';
                   
                   return (
                       <div 
                         key={i} 
                         className={`w-2.5 h-2.5 rounded-sm ${bg}`} 
                         title={d.date.toDateString()}
                       />
                   );
               })}
           </div>
           <div className="flex items-center justify-end gap-2 mt-3 text-[9px] font-bold text-zinc-500 uppercase">
               <span>Less</span>
               <div className="w-2 h-2 rounded-sm bg-zinc-800/50"></div>
               <div className="w-2 h-2 rounded-sm bg-blue-600/60"></div>
               <div className="w-2 h-2 rounded-sm bg-blue-500"></div>
               <span>More</span>
           </div>
      </div>

    </div>
  );
};

export default Analytics;
