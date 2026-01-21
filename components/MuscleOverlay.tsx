
import React from 'react';
import { MuscleGroup } from '../types';

// -------------------------------------------------------------------------
// INSTRUCTIONS FOR USER:
// 1. Upload your specific muscle highlight images to a host (e.g., Imgur, S3).
// 2. Paste the URL for each muscle group below.
// 3. Ensure all images have the same dimensions and a black background 
//    for the best blending effect.
// -------------------------------------------------------------------------
export const MUSCLE_IMAGES: Record<string, string> = {
    // The base image (can be just the body with no highlights or a generic one)
    base: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Body-Base-Placeholder.png', 
    
    // Specific muscle highlights - REPLACE THESE URLs WITH YOUR OWN
    [MuscleGroup.CHEST]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Chest-Highlight.png',
    [MuscleGroup.LATS]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Lats-Highlight.png',
    [MuscleGroup.UPPER_BACK]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Upper-Back-Highlight.png',
    [MuscleGroup.LOWER_BACK]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Lower-Back-Highlight.png',
    [MuscleGroup.TRAPS]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Traps-Highlight.png',
    [MuscleGroup.SHOULDERS]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Shoulders-Highlight.png',
    [MuscleGroup.ARMS]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Arms-Highlight.png',
    [MuscleGroup.CORE]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Abs-Highlight.png',
    [MuscleGroup.LEGS]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Legs-Highlight.png',
    [MuscleGroup.CARDIO]: 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Cardio-Highlight.png',
};

interface MuscleOverlayProps {
    activeMuscles: string[];
    className?: string;
}

const MuscleOverlay: React.FC<MuscleOverlayProps> = ({ activeMuscles, className = "w-full h-full" }) => {
    // Normalize and unique
    const activeSet = new Set(activeMuscles);

    // Smart grouping fallback to ensure highlighting works if detailed muscle names are passed
    if (activeSet.has('Biceps') || activeSet.has('Triceps') || activeSet.has('Forearms')) activeSet.add(MuscleGroup.ARMS);
    if (activeSet.has('Quadriceps') || activeSet.has('Hamstrings') || activeSet.has('Calves') || activeSet.has('Glutes')) activeSet.add(MuscleGroup.LEGS);

    return (
        <div className={`relative ${className} flex items-center justify-center isolate overflow-hidden bg-black rounded-lg`}>
            
            {/* 1. Base Layer (Always visible, sets the foundation) */}
            <img 
                src={MUSCLE_IMAGES.base} 
                className="absolute inset-0 w-full h-full object-contain z-0"
                alt="Base Body"
                style={{ filter: 'brightness(0.6)' }} // Dim the base slightly so highlights pop
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />

            {/* 2. Highlight Layers */}
            {/* We use 'mix-blend-mode: lighten'. 
                Since your images have a black background with blue highlights:
                - Black (0,0,0) + Anything = Anything (Transparent-ish effect)
                - Blue + Grey = Bright Blue
                This allows us to stack multiple jpg/pngs without transparency!
            */}
            {Object.entries(MUSCLE_IMAGES).map(([muscle, src]) => {
                if (muscle === 'base') return null;
                const isActive = activeSet.has(muscle);
                if (!isActive) return null;

                return (
                    <img 
                        key={muscle}
                        src={src}
                        alt={muscle}
                        className="absolute inset-0 w-full h-full object-contain z-10 transition-opacity duration-500"
                        style={{ mixBlendMode: 'lighten' }} 
                        onError={(e) => e.currentTarget.style.display = 'none'}
                    />
                );
            })}
        </div>
    );
};

export default MuscleOverlay;
