
import React from 'react';
import { MuscleGroup } from '../types';

interface BodyHeatmapProps {
  muscles: string[]; // List of muscle groups to highlight
  className?: string;
}

const BodyHeatmap: React.FC<BodyHeatmapProps> = ({ muscles, className = "w-full h-full" }) => {
  const isActive = (m: string) => muscles.includes(m);
  
  // LOGIC MAPPING
  const showChest = isActive(MuscleGroup.CHEST);
  const showShoulders = isActive(MuscleGroup.SHOULDERS);
  const showArms = isActive(MuscleGroup.ARMS); 
  const showAbs = isActive(MuscleGroup.CORE); 
  const showLegs = isActive(MuscleGroup.LEGS) || isActive(MuscleGroup.CARDIO); 
  
  // Back Split
  const showLats = isActive(MuscleGroup.LATS);
  const showTraps = isActive(MuscleGroup.TRAPS);
  const showLowerBack = isActive(MuscleGroup.LOWER_BACK);
  const showUpperBack = isActive(MuscleGroup.UPPER_BACK);
  // Fallback for old data or generic back
  const showAnyBack = showLats || showTraps || showLowerBack || showUpperBack || muscles.includes('Back');

  const showCardio = isActive(MuscleGroup.CARDIO);

  // STYLES
  const baseColor = "url(#muscle-gradient-inactive)"; 
  const activeColor = "url(#muscle-gradient-active)";
  const fill = (active: boolean) => active ? activeColor : baseColor;
  const filter = (active: boolean) => active ? "url(#glow)" : "";

  return (
    <div className={`flex justify-center items-center gap-2 select-none ${className}`}>
      {/* GLOBAL SVG DEFINITIONS (Gradients & Filters) */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="muscle-gradient-active" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>

          <linearGradient id="muscle-gradient-inactive" x1="0%" y1="0%" x2="0%" y2="100%">
             <stop offset="0%" stopColor="#52525b" />
             <stop offset="50%" stopColor="#3f3f46" />
             <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
          
          <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* --- FRONT VIEW --- */}
      <svg viewBox="0 0 200 420" className="h-full w-auto drop-shadow-2xl overflow-visible">
        <g stroke="#18181b" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            
            <path d="M100,20 C112,20 118,30 118,45 C118,58 112,68 100,68 C88,68 82,58 82,45 C82,30 88,20 100,20 Z" fill="#27272a" />

            {/* TRAPS (Front) */}
            <path 
                d="M82,48 L65,70 L85,72 L100,68 L115,72 L135,70 L118,48 L100,52 Z" 
                fill={fill(showTraps)} 
            />

            {/* SHOULDERS */}
            <path 
                d="M65,70 C55,75 45,85 45,100 C45,110 50,118 58,115 L65,105 L75,85 Z" 
                fill={fill(showShoulders)} 
                filter={filter(showShoulders)}
            />
            <path 
                d="M135,70 C145,75 155,85 155,100 C155,110 150,118 142,115 L135,105 L125,85 Z" 
                fill={fill(showShoulders)} 
                filter={filter(showShoulders)}
            />

            {/* CHEST */}
            <path 
                d="M100,75 L100,125 C100,125 115,122 125,115 C135,105 135,85 125,78 C115,72 100,75 100,75 Z" 
                fill={fill(showChest)} 
                filter={filter(showChest)}
            />
            <path 
                d="M100,75 L100,125 C100,125 85,122 75,115 C65,105 65,85 75,78 C85,72 100,75 100,75 Z" 
                fill={fill(showChest)} 
                filter={filter(showChest)}
            />

            {/* BICEPS */}
            <path 
                d="M58,115 C55,125 55,135 60,145 L70,140 C72,130 72,120 65,105 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />
            <path 
                d="M142,115 C145,125 145,135 140,145 L130,140 C128,130 128,120 135,105 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />

            {/* FOREARMS */}
            <path 
                d="M60,145 C55,155 52,180 55,195 L68,200 C72,180 72,155 70,140 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />
            <path 
                d="M140,145 C145,155 148,180 145,195 L132,200 C128,180 128,155 130,140 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />

            {/* ABS */}
            <path 
                d="M85,125 L115,125 L112,165 C110,175 105,180 100,180 C95,180 90,175 88,165 Z" 
                fill={fill(showAbs || showCardio)} 
                filter={filter(showAbs || showCardio)}
            />
            
            {/* OBLIQUES */}
            <path 
                d="M85,125 L88,165 C80,160 75,145 75,125 Z" 
                fill={fill(showAbs)} 
                filter={filter(showAbs)}
            />
            <path 
                d="M115,125 L112,165 C120,160 125,145 125,125 Z" 
                fill={fill(showAbs)} 
                filter={filter(showAbs)}
            />

            {/* QUADS */}
            <path 
                d="M88,170 C75,180 70,200 75,245 C80,260 90,260 98,255 L98,185 L88,170 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />
            <path 
                d="M112,170 C125,180 130,200 125,245 C120,260 110,260 102,255 L102,185 L112,170 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />
            <path d="M98,185 L98,230 L100,225 L102,230 L102,185 Z" fill="#27272a" />

            {/* CALVES */}
            <path 
                d="M75,280 C70,295 70,320 78,350 L85,350 C88,320 88,295 85,280 L75,280 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />
            <path 
                d="M125,280 C130,295 130,320 122,350 L115,350 C112,320 112,295 115,280 L125,280 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />

            <path d="M78,255 L95,255 L90,280 L80,280 Z" fill="#3f3f46" />
            <path d="M122,255 L105,255 L110,280 L120,280 Z" fill="#3f3f46" />

            <path d="M78,350 L85,350 L88,365 L68,365 Z" fill="#27272a" />
            <path d="M122,350 L115,350 L112,365 L132,365 Z" fill="#27272a" />

        </g>
      </svg>

      {/* --- BACK VIEW --- */}
      <svg viewBox="0 0 200 420" className="h-full w-auto drop-shadow-2xl overflow-visible">
        <g stroke="#18181b" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            
            <path d="M100,20 C112,20 118,30 118,45 C118,58 112,68 100,68 C88,68 82,58 82,45 C82,30 88,20 100,20 Z" fill="#27272a" />

            {/* TRAPS (Back) */}
            <path 
                d="M82,48 L60,65 L100,85 L140,65 L118,48 L100,52 Z" 
                fill={fill(showTraps)} 
                filter={filter(showTraps)}
            />
            <path d="M100,52 L100,180" stroke="#18181b" strokeWidth="2" fill="none" />

            {/* REAR DELTS */}
            <path 
                d="M60,65 L45,80 L52,100 L70,85 Z" 
                fill={fill(showShoulders)} 
                filter={filter(showShoulders)}
            />
            <path 
                d="M140,65 L155,80 L148,100 L130,85 Z" 
                fill={fill(showShoulders)} 
                filter={filter(showShoulders)}
            />

            {/* LATS */}
            <path 
                d="M70,85 L60,130 C75,160 90,170 100,170 L100,85 L70,85 Z" 
                fill={fill(showLats)} 
                filter={filter(showLats)}
            />
            <path 
                d="M130,85 L140,130 C125,160 110,170 100,170 L100,85 L130,85 Z" 
                fill={fill(showLats)} 
                filter={filter(showLats)}
            />

            {/* TRICEPS */}
            <path 
                d="M52,100 L48,135 L60,140 L70,115 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />
            <path 
                d="M148,100 L152,135 L140,140 L130,115 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />

            {/* FOREARMS (Back) */}
            <path 
                d="M48,135 L40,185 L55,190 L60,140 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />
            <path 
                d="M152,135 L160,185 L145,190 L140,140 Z" 
                fill={fill(showArms)} 
                filter={filter(showArms)}
            />

            {/* LOWER BACK / UPPER BACK */}
            <path 
                d="M90,140 L110,140 L105,170 L95,170 Z" 
                fill={fill(showLowerBack || showUpperBack)} 
                opacity={0.8}
            />

            {/* GLUTES */}
            <path 
                d="M100,170 C80,170 65,180 65,210 C65,235 95,240 100,240 L100,170 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />
            <path 
                d="M100,170 C120,170 135,180 135,210 C135,235 105,240 100,240 L100,170 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />

            {/* HAMSTRINGS */}
            <path 
                d="M65,240 C60,270 65,290 70,300 L95,300 C100,290 105,270 95,240 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />
            <path 
                d="M135,240 C140,270 135,290 130,300 L105,300 C100,290 95,270 105,240 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />

            {/* CALVES (Back) */}
            <path 
                d="M70,300 C60,320 65,350 78,380 L88,380 C95,350 95,320 95,300 L70,300 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />
            <path 
                d="M130,300 C140,320 135,350 122,380 L112,380 C105,350 105,320 105,300 L130,300 Z" 
                fill={fill(showLegs)} 
                filter={filter(showLegs)}
            />

            <path d="M78,380 L88,380 L92,395 L68,395 Z" fill="#27272a" />
            <path d="M122,380 L112,380 L108,395 L132,395 Z" fill="#27272a" />
        </g>
      </svg>
    </div>
  );
};

export default BodyHeatmap;
