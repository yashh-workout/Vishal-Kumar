
import React from 'react';
import { Achievement } from '../types';
import { Trophy, Star, X, Zap } from 'lucide-react';

interface LevelUpModalProps {
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  achievements: Achievement[];
  onClose: () => void;
}

const LevelUpModal: React.FC<LevelUpModalProps> = ({ 
  xpEarned, 
  leveledUp, 
  newLevel, 
  achievements = [], // Default to empty array to prevent crash
  onClose 
}) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div 
        className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl p-6 relative overflow-hidden text-center animate-in zoom-in-95"
        onClick={e => e.stopPropagation()}
      >
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

        {leveledUp ? (
          <div className="mb-6 relative z-10">
             <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-900/50 mb-4 animate-bounce">
                <Trophy className="w-10 h-10 text-white fill-current" />
             </div>
             <h2 className="text-3xl font-black italic text-white tracking-tighter mb-1">LEVEL UP!</h2>
             <p className="text-zinc-400 font-bold uppercase tracking-widest text-xs">You reached Level {newLevel}</p>
          </div>
        ) : (
          <div className="mb-6 relative z-10">
             <div className="w-16 h-16 mx-auto bg-zinc-800 rounded-full flex items-center justify-center mb-3">
                <Zap className="w-8 h-8 text-blue-500 fill-current" />
             </div>
             <h2 className="text-xl font-black text-white mb-1">WORKOUT COMPLETE</h2>
             <p className="text-zinc-500 text-xs font-bold uppercase">Great job keeping the streak alive!</p>
          </div>
        )}

        {/* XP Gained */}
        <div className="bg-zinc-950/50 rounded-xl p-4 mb-6 border border-zinc-800/50 relative z-10">
           <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">XP Earned</div>
           <div className="text-4xl font-black text-white tracking-tight">+{xpEarned} <span className="text-sm text-zinc-600">XP</span></div>
        </div>

        {/* Achievements Unlocked */}
        {achievements.length > 0 && (
           <div className="mb-6 relative z-10">
               <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">Achievements Unlocked</h3>
               <div className="space-y-2">
                   {achievements.map(ach => (
                       <div key={ach.id} className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-500/30 p-3 rounded-xl flex items-center gap-3 text-left">
                           <div className="text-2xl">{ach.icon}</div>
                           <div>
                               <div className="font-bold text-white text-sm">{ach.name}</div>
                               <div className="text-[10px] text-zinc-400">{ach.description}</div>
                           </div>
                       </div>
                   ))}
               </div>
           </div>
        )}

        <button 
          onClick={onClose}
          className="w-full py-4 bg-white hover:bg-zinc-200 text-black font-black rounded-xl shadow-lg transition-colors relative z-10"
        >
          CONTINUE
        </button>
      </div>
    </div>
  );
};

export default LevelUpModal;
