
import React from 'react';
import { X, Play, Video, Dumbbell, Activity, Plus } from 'lucide-react';
import { Exercise } from '../types';

interface ExercisePreviewModalProps {
  ex: Exercise;
  onClose: () => void;
  onAdd?: () => void; // Optional: If provided, shows the "Add" button
}

const ExercisePreviewModal: React.FC<ExercisePreviewModalProps> = ({ ex, onClose, onAdd }) => {
  const isVideo = ex.gifUrl?.endsWith('.mp4');

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="bg-zinc-900 w-full sm:max-w-xl h-[90vh] sm:h-auto sm:rounded-3xl rounded-t-3xl border border-zinc-800 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-10 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Video/Header Area */}
        <div className="relative h-80 sm:h-[500px] bg-zinc-950 flex items-center justify-center overflow-hidden group">
          {/* Blurred Background for consistent fill */}
          {ex.gifUrl && (
              <div className="absolute inset-0 opacity-20 blur-2xl scale-125">
                  <img src={ex.gifUrl} className="w-full h-full object-cover" />
              </div>
          )}

          {/* Main Content */}
          {ex.gifUrl ? (
             isVideo ? (
               <video 
                  src={ex.gifUrl} 
                  className="w-full h-full object-contain relative z-10" 
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
               />
             ) : (
               <img src={ex.gifUrl} alt={ex.name} className="w-full h-full object-contain relative z-10" />
             )
          ) : (
             <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                <Dumbbell className="w-32 h-32 text-zinc-700 opacity-20" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-blue-600/20 backdrop-blur-md flex items-center justify-center border border-blue-500/50 shadow-[0_0_30px_rgba(37,99,235,0.3)]">
                       <Play className="w-8 h-8 text-blue-500 ml-1" fill="currentColor" />
                    </div>
                </div>
             </div>
          )}
          
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center hover:bg-black/70 transition-colors z-20 border border-white/10"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-zinc-900 via-zinc-900/90 to-transparent z-20">
             <div className="flex gap-2 mb-2 flex-wrap">
                 <div className="inline-block px-3 py-1 rounded-full bg-blue-600/90 text-white text-[10px] font-bold uppercase tracking-wider shadow-lg">
                    {ex.muscleGroup}
                 </div>
                 {ex.secondaryMuscles?.map(m => (
                     <div key={m} className="inline-block px-3 py-1 rounded-full bg-zinc-700/80 text-zinc-300 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm border border-white/10">
                        {m}
                     </div>
                 ))}
             </div>
             <h2 className="text-3xl font-black text-white leading-none tracking-tight shadow-black drop-shadow-lg">{ex.name}</h2>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 flex-1 overflow-y-auto bg-zinc-900">
           
           {/* Quick Stats */}
           <div className="grid grid-cols-3 gap-4">
              <div className="bg-zinc-950/50 p-3 rounded-2xl border border-zinc-800 text-center">
                 <div className="text-zinc-500 text-[10px] uppercase font-bold mb-1">Equipment</div>
                 <div className="text-zinc-300 text-xs font-semibold">{ex.equipment || 'Standard'}</div>
              </div>
              <div className="bg-zinc-950/50 p-3 rounded-2xl border border-zinc-800 text-center">
                 <div className="text-zinc-500 text-[10px] uppercase font-bold mb-1">Type</div>
                 <div className="text-zinc-300 text-xs font-semibold">Strength</div>
              </div>
              <div className="bg-zinc-950/50 p-3 rounded-2xl border border-zinc-800 text-center">
                 <div className="text-zinc-500 text-[10px] uppercase font-bold mb-1">Difficulty</div>
                 <div className="text-zinc-300 text-xs font-semibold">Medium</div>
              </div>
           </div>

           {/* Instructions */}
           <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-500" /> Instructions
              </h3>
              {ex.instructions ? (
                  <div className="space-y-3">
                      {ex.instructions.map((inst, i) => (
                           <div key={i} className="flex gap-3">
                              <div className="w-6 h-6 rounded-full bg-zinc-800 flex-shrink-0 flex items-center justify-center text-xs font-bold text-zinc-400">{i+1}</div>
                              <p className="text-zinc-400 text-sm leading-relaxed">{inst}</p>
                          </div>
                      ))}
                  </div>
              ) : (
                  <div className="space-y-3">
                      <div className="flex gap-3">
                          <div className="w-6 h-6 rounded-full bg-zinc-800 flex-shrink-0 flex items-center justify-center text-xs font-bold text-zinc-400">1</div>
                          <p className="text-zinc-400 text-sm leading-relaxed">Prepare your equipment and assume the starting position with proper posture.</p>
                      </div>
                      <div className="flex gap-3">
                          <div className="w-6 h-6 rounded-full bg-zinc-800 flex-shrink-0 flex items-center justify-center text-xs font-bold text-zinc-400">2</div>
                          <p className="text-zinc-400 text-sm leading-relaxed">Execute the movement with control, focusing on the target muscle group: <span className="text-blue-400">{ex.muscleGroup}</span>.</p>
                      </div>
                      <div className="flex gap-3">
                          <div className="w-6 h-6 rounded-full bg-zinc-800 flex-shrink-0 flex items-center justify-center text-xs font-bold text-zinc-400">3</div>
                          <p className="text-zinc-400 text-sm leading-relaxed">Return to the starting position slowly. Breathe rhythmically throughout the set.</p>
                      </div>
                  </div>
              )}
           </div>
        </div>

        {/* Action Footer (Only if onAdd provided) */}
        {onAdd && (
            <div className="p-4 bg-zinc-900 border-t border-zinc-800 pb-safe">
            <button 
                onClick={onAdd}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
                <span>Add to Workout</span>
                <Plus className="w-5 h-5" />
            </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default ExercisePreviewModal;
