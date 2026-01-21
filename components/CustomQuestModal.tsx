
import React, { useState } from 'react';
import { X, Sword, Check, Zap, Target, Save } from 'lucide-react';
import { QUEST_ICONS, QUEST_GRADIENTS } from '../constants';

interface CustomQuestModalProps {
  onClose: () => void;
  onCreate: (data: { name: string, icon: string, color: string, target: number, unit: 'reps' | 'seconds' }) => void;
}

const CustomQuestModal: React.FC<CustomQuestModalProps> = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('50');
  const [unit, setUnit] = useState<'reps' | 'seconds'>('reps');
  const [selectedIcon, setSelectedIcon] = useState(QUEST_ICONS[0]);
  const [selectedColor, setSelectedColor] = useState(QUEST_GRADIENTS[0]);

  const handleSubmit = () => {
    if (!name.trim()) return;
    const targetVal = parseInt(target);
    if (isNaN(targetVal) || targetVal <= 0) return;

    onCreate({
      name,
      icon: selectedIcon,
      color: selectedColor,
      target: targetVal,
      unit
    });
  };

  // Determine main color for preview ring
  const ringColor = selectedColor.includes('red') || selectedColor.includes('orange') || selectedColor.includes('pink') ? '#ef4444' : '#3b82f6';

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
       <div 
         className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl relative overflow-hidden animate-in zoom-in-95"
         onClick={e => e.stopPropagation()}
       >
          {/* Header */}
          <div className="flex justify-between items-center p-6 pb-2 relative z-10">
             <h3 className="text-xl font-black italic text-white tracking-tighter flex items-center gap-2">
                 <Sword className="w-6 h-6 text-blue-500" /> CUSTOM QUEST
             </h3>
             <button onClick={onClose} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
                 <X className="w-6 h-6" />
             </button>
          </div>

          <div className="p-6 space-y-6 relative z-10 overflow-y-auto max-h-[80vh]">
              
              {/* Live Preview */}
              <div className="flex justify-center mb-6 relative">
                 <div className={`absolute inset-0 bg-gradient-to-br ${selectedColor} opacity-20 blur-3xl scale-150 rounded-full`}></div>
                 <div className="relative w-28 h-28 rounded-full bg-zinc-900/90 border border-white/10 shadow-2xl flex items-center justify-center overflow-hidden animate-in zoom-in duration-300">
                     <span className="text-5xl relative z-10 drop-shadow-md select-none">{selectedIcon}</span>
                     {/* Progress Ring Simulation */}
                     <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                        <circle cx="56" cy="56" r="48" stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="transparent" />
                        <circle cx="56" cy="56" r="48" stroke={ringColor} strokeWidth="4" fill="transparent" strokeDasharray="100 100" strokeDashoffset="75" strokeLinecap="round" />
                     </svg>
                 </div>
                 <div className="absolute -bottom-10 font-bold text-white text-base bg-black/60 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-sm">
                     {target} {unit}
                 </div>
              </div>

              {/* Name Input */}
              <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Quest Name</label>
                  <input 
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. 100 Squats"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-white font-bold text-xl focus:border-blue-500 outline-none placeholder-zinc-700"
                      autoFocus
                  />
              </div>

              {/* Goal Config */}
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Target</label>
                      <input 
                          type="number"
                          value={target}
                          onChange={e => setTarget(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-center text-white font-bold text-xl focus:border-blue-500 outline-none"
                      />
                  </div>
                  <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Unit</label>
                      <div className="flex bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
                          <button 
                             onClick={() => setUnit('reps')}
                             className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase transition-all ${unit === 'reps' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-500'}`}
                          >
                              Reps
                          </button>
                          <button 
                             onClick={() => setUnit('seconds')}
                             className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase transition-all ${unit === 'seconds' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-500'}`}
                          >
                              Secs
                          </button>
                      </div>
                  </div>
              </div>

              {/* Icon Picker */}
              <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Choose Icon</label>
                  <div className="grid grid-cols-6 gap-3">
                      {QUEST_ICONS.map(icon => (
                          <button
                             key={icon}
                             onClick={() => setSelectedIcon(icon)}
                             className={`aspect-square rounded-xl flex items-center justify-center text-2xl transition-all ${selectedIcon === icon ? 'bg-white text-black shadow-lg scale-110' : 'bg-zinc-900 border border-zinc-800 hover:bg-zinc-800'}`}
                          >
                              {icon}
                          </button>
                      ))}
                  </div>
              </div>

              {/* Color Picker */}
              <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Theme</label>
                  <div className="grid grid-cols-4 gap-3">
                      {QUEST_GRADIENTS.map(grad => (
                          <button
                             key={grad}
                             onClick={() => setSelectedColor(grad)}
                             className={`h-14 rounded-xl bg-gradient-to-br ${grad} transition-all relative ${selectedColor === grad ? 'ring-2 ring-white scale-105' : 'opacity-60 hover:opacity-100'}`}
                          >
                              {selectedColor === grad && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                      <Check className="w-6 h-6 text-white drop-shadow-md" strokeWidth={3} />
                                  </div>
                              )}
                          </button>
                      ))}
                  </div>
              </div>

              <button 
                  onClick={handleSubmit}
                  disabled={!name.trim()}
                  className="w-full py-4 bg-white hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed text-black font-black rounded-xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
              >
                  <Save className="w-5 h-5" />
                  SAVE TO LIST
              </button>
              <p className="text-xs text-center text-zinc-500 font-medium">
                  Created quest will be stored in your Daily Quest list.
              </p>

          </div>
       </div>
    </div>
  );
};

export default CustomQuestModal;
