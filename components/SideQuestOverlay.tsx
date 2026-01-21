
import React, { useState, useEffect, useRef } from 'react';
import { Plus, Minus, X, Check, Trophy, Edit2, Sword, Target } from 'lucide-react';
import { SideQuest, WorkoutSession } from '../types';
import { getSideQuests, saveSideQuests, saveWorkout } from '../services/storage';
import { processWorkoutGamification } from '../services/gamification';
import LevelUpModal from './LevelUpModal';

interface SideQuestOverlayProps {
  refreshTrigger: number;
  onRefresh: () => void;
}

const SideQuestOverlay: React.FC<SideQuestOverlayProps> = ({ refreshTrigger, onRefresh }) => {
  const [quests, setQuests] = useState<SideQuest[]>([]);
  const [activeQuestId, setActiveQuestId] = useState<string | null>(null);
  
  // Dragging Refs (Mutable state for performance to avoid re-renders during drag)
  const dragInfo = useRef<{ id: string, startX: number, startY: number, offsetX: number, offsetY: number } | null>(null);
  const isDragging = useRef(false);

  // Completion State
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpData, setLevelUpData] = useState<any>(null);

  // Load Quests safely
  useEffect(() => {
    const list = getSideQuests();
    setQuests(list || []);
  }, [refreshTrigger]);

  // --- PHYSICS ENGINE ---
  const handlePointerDown = (e: React.PointerEvent, quest: SideQuest) => {
      e.preventDefault(); // Prevent scrolling on touch
      e.stopPropagation();
      
      const target = e.currentTarget as HTMLElement;
      target.setPointerCapture(e.pointerId);
      
      // Safety check for position
      const initialX = quest.position?.x || window.innerWidth - 80;
      const initialY = quest.position?.y || 150;

      dragInfo.current = {
          id: quest.id,
          startX: e.clientX,
          startY: e.clientY,
          offsetX: e.clientX - initialX,
          offsetY: e.clientY - initialY
      };
      isDragging.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
      if (!dragInfo.current) return;
      e.preventDefault();
      e.stopPropagation();

      const { startX, startY, offsetX, offsetY, id } = dragInfo.current;
      const dx = Math.abs(e.clientX - startX);
      const dy = Math.abs(e.clientY - startY);

      // Threshold to detect intention vs accidental jitter
      if (dx > 5 || dy > 5) {
          isDragging.current = true;
      }

      if (isDragging.current) {
          const newX = e.clientX - offsetX;
          const newY = e.clientY - offsetY;

          // Boundary Clamping (Keep on screen)
          const clampedX = Math.max(10, Math.min(window.innerWidth - 70, newX));
          const clampedY = Math.max(70, Math.min(window.innerHeight - 100, newY));

          setQuests(prev => prev.map(q => {
              if (q.id === id) {
                  return { ...q, position: { x: clampedX, y: clampedY } };
              }
              return q;
          }));
      }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
      if (!dragInfo.current) return;
      
      const target = e.currentTarget as HTMLElement;
      target.releasePointerCapture(e.pointerId);

      // Save final position
      saveSideQuests(quests);

      // Handle Click (if didn't drag significantly)
      if (!isDragging.current) {
          setActiveQuestId(dragInfo.current.id);
      }

      dragInfo.current = null;
      isDragging.current = false;
  };

  // --- ACTIONS ---
  const updateQuest = (id: string, updates: Partial<SideQuest>) => {
      const updated = quests.map(q => q.id === id ? { ...q, ...updates } : q);
      setQuests(updated);
      saveSideQuests(updated);
  };

  const completeQuest = (quest: SideQuest) => {
      // Validation: Must record sets. Defaults to 1 if user forgot (to avoid div by zero)
      const setsCount = Math.max(1, quest.setsCompleted);

      const timestamp = Date.now();
      const session: WorkoutSession = {
          id: `sq-${timestamp}`,
          name: `Quest: ${quest.name}`,
          startTime: timestamp,
          endTime: timestamp + 60000, 
          durationSeconds: quest.unit === 'seconds' ? quest.currentReps : 60,
          volume: quest.currentReps, 
          exercises: [{
              id: `ex-${timestamp}`,
              exerciseId: quest.templateId, 
              sets: Array.from({ length: setsCount }).map((_, i) => ({
                  id: `s-${timestamp}-${i}`,
                  reps: Math.ceil(quest.currentReps / setsCount), // Distribute roughly
                  weight: 0,
                  completed: true,
                  type: 'normal'
              }))
          }],
          isSideQuest: true,
          energyLevel: 'high'
      };

      saveWorkout(session);
      
      const gameResults = processWorkoutGamification(session);
      if (gameResults.leveledUp || gameResults.unlockedAchievements.length > 0) {
          setLevelUpData(gameResults);
          setShowLevelUp(true);
      }

      const remaining = quests.filter(q => q.id !== quest.id);
      setQuests(remaining);
      saveSideQuests(remaining);
      setActiveQuestId(null);
      onRefresh(); 
  };

  const activeQuest = quests.find(q => q.id === activeQuestId);

  return (
    <>
        {/* --- FLOATING WIDGETS LAYER --- */}
        <div className="fixed inset-0 pointer-events-none z-[80] overflow-hidden">
            {quests.filter(q => q?.position?.x !== undefined).map((q) => {
                const progress = Math.min(100, (q.currentReps / (q.targetReps || 1)) * 100);
                const isComplete = q.currentReps >= q.targetReps && q.setsCompleted > 0;
                
                return (
                    <div
                        key={q.id}
                        onPointerDown={(e) => handlePointerDown(e, q)}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        style={{ 
                            transform: `translate(${q.position.x}px, ${q.position.y}px)`,
                            touchAction: 'none'
                        }}
                        className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing group transition-transform active:scale-95"
                    >
                        {/* Glow Effect */}
                        <div className={`absolute inset-0 rounded-full blur-xl bg-gradient-to-r ${q.color} opacity-40 group-hover:opacity-70 transition-opacity`}></div>

                        <div className="relative w-16 h-16 rounded-full bg-zinc-900/90 backdrop-blur-md border border-white/10 shadow-2xl flex items-center justify-center overflow-hidden">
                             {/* Progress Ring SVG */}
                             <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                                <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="transparent" />
                                <circle 
                                    cx="32" cy="32" r="28" 
                                    stroke="currentColor" 
                                    strokeWidth="3" 
                                    fill="transparent" 
                                    strokeDasharray={2 * Math.PI * 28}
                                    strokeDashoffset={2 * Math.PI * 28 * (1 - progress / 100)}
                                    strokeLinecap="round"
                                    className={`${isComplete ? 'text-emerald-400' : 'text-blue-500'} transition-all duration-500`}
                                />
                             </svg>
                             
                             <span className="text-2xl relative z-10 drop-shadow-md select-none">{q.icon}</span>
                             
                             {/* Mini Badge */}
                             {isComplete && (
                                 <div className="absolute top-0 right-0 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center animate-bounce shadow-lg border border-zinc-900">
                                     <Check className="w-3 h-3 text-white stroke-[4]" />
                                 </div>
                             )}
                        </div>
                        
                        {/* Label below */}
                        <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-1 bg-black/80 rounded-md text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-sm border border-white/10 pointer-events-none select-none shadow-xl">
                            {q.currentReps}/{q.targetReps}
                        </div>
                    </div>
                );
            })}
        </div>

        {/* --- INTERACTION MODAL (HUD STYLE) --- */}
        {activeQuest && (
            <QuestModal 
                quest={activeQuest} 
                onClose={() => setActiveQuestId(null)}
                onUpdate={(updates) => updateQuest(activeQuest.id, updates)}
                onComplete={() => completeQuest(activeQuest)}
                onDelete={() => {
                    const remaining = quests.filter(q => q.id !== activeQuest.id);
                    setQuests(remaining);
                    saveSideQuests(remaining);
                    setActiveQuestId(null);
                }}
            />
        )}

        {/* --- LEVEL UP MODAL --- */}
        {showLevelUp && levelUpData && (
            <LevelUpModal 
                xpEarned={levelUpData.xpEarned}
                leveledUp={levelUpData.leveledUp}
                newLevel={levelUpData.newLevel}
                achievements={levelUpData.unlockedAchievements}
                onClose={() => {
                    setShowLevelUp(false);
                    onRefresh();
                }}
            />
        )}
    </>
  );
};

// --- SUB-COMPONENT: The HUD Modal ---
const QuestModal = ({ 
    quest, onClose, onUpdate, onComplete, onDelete 
}: { 
    quest: SideQuest, 
    onClose: () => void, 
    onUpdate: (u: Partial<SideQuest>) => void,
    onComplete: () => void,
    onDelete: () => void
}) => {
    const [isEditingGoal, setIsEditingGoal] = useState(false);
    const [tempGoal, setTempGoal] = useState(quest.targetReps.toString());
    
    // Validation Logic
    const isRepsComplete = quest.currentReps >= quest.targetReps;
    const isSetsValid = quest.setsCompleted > 0;
    const canComplete = isRepsComplete && isSetsValid;

    const add = (amount: number) => {
        onUpdate({ currentReps: Math.max(0, quest.currentReps + amount) });
    };

    const saveGoal = () => {
        const val = parseInt(tempGoal);
        if (!isNaN(val) && val > 0) onUpdate({ targetReps: val });
        setIsEditingGoal(false);
    };

    return (
        <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200" onClick={onClose}>
            <div 
                className="bg-zinc-950 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-300"
                onClick={e => e.stopPropagation()}
            >
                {/* Dynamic Background */}
                <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${quest.color} opacity-20 blur-3xl -mr-20 -mt-20 pointer-events-none`}></div>
                
                {/* Header */}
                <div className="flex justify-between items-start p-6 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-4xl shadow-inner select-none">
                            {quest.icon}
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-[10px] font-bold text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 uppercase tracking-wider">Side Quest</span>
                            </div>
                            <h3 className="text-xl font-black text-white italic tracking-tight">{quest.name}</h3>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 bg-zinc-900/50 hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-white transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Main Counter */}
                <div className="px-6 py-4 flex flex-col items-center relative z-10">
                    <div className="text-8xl font-black text-white tabular-nums tracking-tighter drop-shadow-2xl">
                        {quest.currentReps}
                    </div>
                    
                    {isEditingGoal ? (
                        <div className="flex items-center gap-2 mt-2 bg-zinc-900 p-2 rounded-lg border border-zinc-700">
                            <span className="text-sm font-bold text-zinc-500 uppercase pl-2">Target:</span>
                            <input 
                                type="number"
                                value={tempGoal}
                                onChange={e => setTempGoal(e.target.value)}
                                className="w-20 bg-black border border-zinc-700 rounded-md text-center text-white font-bold text-base p-1 focus:border-blue-500 outline-none"
                                autoFocus
                                onBlur={saveGoal}
                                onKeyDown={e => e.key === 'Enter' && saveGoal()}
                            />
                        </div>
                    ) : (
                        <button 
                            onClick={() => { setTempGoal(quest.targetReps.toString()); setIsEditingGoal(true); }}
                            className="flex items-center gap-1 text-zinc-500 hover:text-white transition-colors mt-2 group"
                        >
                            <span className="text-sm font-bold uppercase tracking-wider group-hover:underline">
                                / {quest.targetReps} {quest.unit === 'seconds' ? 'Secs' : 'Reps'}
                            </span>
                            <Edit2 className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
                        </button>
                    )}
                </div>

                {/* Controls */}
                <div className="p-6 pt-2 space-y-4 relative z-10">
                    {/* Quick Add Grid */}
                    <div className="grid grid-cols-3 gap-3">
                        {[5, 10, 20].map(val => (
                            <button 
                                key={val}
                                onClick={() => add(val)}
                                className="py-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-600 rounded-2xl text-white font-bold text-base transition-all active:scale-95 shadow-lg select-none"
                            >
                                +{val}
                            </button>
                        ))}
                    </div>

                    {/* Fine Tune */}
                    <div className="flex items-center justify-between bg-zinc-900 rounded-2xl p-2 border border-zinc-800">
                        <button onClick={() => add(-1)} className="w-14 h-12 flex items-center justify-center hover:bg-zinc-800 rounded-xl text-zinc-400 transition-colors"><Minus className="w-6 h-6" /></button>
                        <span className="text-xs font-bold text-zinc-600 uppercase tracking-widest select-none">Fine Tune</span>
                        <button onClick={() => add(1)} className="w-14 h-12 flex items-center justify-center hover:bg-zinc-800 rounded-xl text-white transition-colors"><Plus className="w-6 h-6" /></button>
                    </div>

                    {/* Sets Tracker - Highlights Red if invalid */}
                    <div className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${!isSetsValid && isRepsComplete ? 'bg-red-900/10 border-red-500/50 animate-pulse' : 'border-transparent'}`}>
                        <div className="flex items-center gap-3">
                            <Sword className={`w-5 h-5 ${!isSetsValid && isRepsComplete ? 'text-red-500' : 'text-purple-500'}`} />
                            <span className={`text-xs font-bold uppercase tracking-wide ${!isSetsValid && isRepsComplete ? 'text-red-400' : 'text-zinc-400'}`}>Sets Completed</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={() => onUpdate({ setsCompleted: Math.max(0, quest.setsCompleted - 1) })} className="text-zinc-600 hover:text-white"><Minus className="w-5 h-5"/></button>
                            <span className="font-mono font-bold text-white text-xl select-none min-w-[24px] text-center">{quest.setsCompleted}</span>
                            <button onClick={() => onUpdate({ setsCompleted: quest.setsCompleted + 1 })} className="text-zinc-600 hover:text-white"><Plus className="w-5 h-5"/></button>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-2 flex flex-col gap-2">
                        <div className="flex gap-3">
                            <button 
                                onClick={onDelete}
                                className="p-4 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                            >
                                <X className="w-6 h-6" />
                            </button>
                            
                            <button 
                                disabled={!canComplete}
                                onClick={onComplete}
                                className={`flex-1 py-4 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xl ${
                                    canComplete
                                    ? 'bg-gradient-to-r from-emerald-500 to-green-600 hover:scale-[1.02] text-white shadow-emerald-900/50' 
                                    : 'bg-zinc-800 text-zinc-600 cursor-not-allowed border border-zinc-700'
                                }`}
                            >
                                {canComplete ? (
                                    <>
                                        <Trophy className="w-5 h-5 fill-current animate-bounce" /> Claim Victory
                                    </>
                                ) : (
                                    <>
                                        <Target className="w-5 h-5" /> Reach Goal
                                    </>
                                )}
                            </button>
                        </div>
                        
                        {/* Validation Error Message */}
                        {isRepsComplete && !isSetsValid && (
                            <div className="text-center text-xs font-bold text-red-500 uppercase tracking-wide animate-pulse mt-1">
                                ⚠ Please record how many sets you did!
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Complete Confetti Effect (CSS only) */}
                {canComplete && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        {[...Array(20)].map((_, i) => (
                            <div 
                                key={i}
                                className="absolute w-2 h-2 bg-emerald-500 rounded-full animate-ping"
                                style={{
                                    top: `${Math.random() * 100}%`,
                                    left: `${Math.random() * 100}%`,
                                    animationDuration: `${1 + Math.random()}s`,
                                    animationDelay: `${Math.random()}s`
                                }}
                            ></div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SideQuestOverlay;
