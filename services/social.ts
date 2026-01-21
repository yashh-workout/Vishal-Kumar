
import { SocialUser, SocialPost, WorkoutExercise } from '../types';
import { DEFAULT_EXERCISES } from '../constants';

// Mock Data Generators for a robust demo experience
const MOCK_USERS: SocialUser[] = [
    { id: 'u1', name: 'Mike Tyson', handle: '@ironmike', level: 42, isFollowing: false, isFollower: true, streak: 12 },
    { id: 'u2', name: 'Sarah Connor', handle: '@terminator', level: 15, isFollowing: true, isFollower: true, streak: 5 },
    { id: 'u3', name: 'David Goggins', handle: '@stayhard', level: 99, isFollowing: true, isFollower: false, streak: 450 },
    { id: 'u4', name: 'Arnold S.', handle: '@schwarzenegger', level: 80, isFollowing: false, isFollower: false, streak: 30 },
    { id: 'u5', name: 'Jane Doe', handle: '@jane_lifts', level: 5, isFollowing: false, isFollower: true, streak: 2 },
    { id: 'u6', name: 'Chris B.', handle: '@cbum', level: 60, isFollowing: true, isFollower: true, streak: 88 },
];

const WORKOUT_NAMES = ['Leg Day Destruction', 'Chest Pump', 'Back & Biceps', 'Full Body Conditioning', 'Heavy Deadlifts', 'Morning Cardio', 'Shoulder Boulder'];

// In-memory state for the session
let sessionUsers = [...MOCK_USERS];
let sessionPosts: SocialPost[] = [];

// Initialize some posts
if (sessionPosts.length === 0) {
    const now = Date.now();
    sessionUsers.forEach(u => {
        // Create 1-2 posts per user
        const numPosts = Math.floor(Math.random() * 2) + 1;
        for(let i=0; i<numPosts; i++) {
            const timeOffset = Math.floor(Math.random() * 172800000); // last 48 hours
            
            // Generate detailed exercises
            const exCount = Math.floor(Math.random() * 4) + 2; // 2-5 exercises
            const detailedExercises: WorkoutExercise[] = [];
            const summaryExercises: { name: string, sets: string }[] = [];
            let totalVolume = 0;

            for(let j=0; j<exCount; j++) {
                const def = DEFAULT_EXERCISES[Math.floor(Math.random() * DEFAULT_EXERCISES.length)];
                const setsCount = Math.floor(Math.random() * 3) + 3; // 3-5 sets
                const sets = [];
                
                // Pick a weight range based on exercise type (simple heuristic)
                const baseWeight = def.muscleGroup === 'Legs' ? 60 : def.muscleGroup === 'Chest' ? 40 : 15;
                
                for(let k=0; k<setsCount; k++) {
                    const w = Math.floor(Math.random() * 20) + baseWeight;
                    const r = Math.floor(Math.random() * 6) + 8; // 8-14 reps
                    sets.push({
                        id: `s_${u.id}_${i}_${j}_${k}`,
                        reps: r,
                        weight: w,
                        completed: true,
                        type: 'normal' as const
                    });
                    totalVolume += w * r;
                }

                detailedExercises.push({
                    id: `ex_${u.id}_${i}_${j}`,
                    exerciseId: def.id,
                    sets: sets
                });

                // Summary string for feed card
                const lastSet = sets[sets.length-1];
                summaryExercises.push({
                    name: def.name,
                    sets: `${setsCount} sets • Best: ${lastSet.weight}kg`
                });
            }

            sessionPosts.push({
                id: `post_${u.id}_${i}`,
                userId: u.id,
                user: u,
                workoutName: WORKOUT_NAMES[Math.floor(Math.random() * WORKOUT_NAMES.length)],
                timestamp: now - timeOffset,
                volume: totalVolume,
                duration: Math.floor(Math.random() * 3600) + 1800,
                energy: Math.random() > 0.5 ? 'high' : 'normal',
                exercises: summaryExercises,
                rawExercises: detailedExercises,
                likes: Math.floor(Math.random() * 50),
                isLiked: false,
                protein: Math.floor(Math.random() * 40) + 20 // Random Protein 20-60g
            });
        }
    });
    sessionPosts.sort((a,b) => b.timestamp - a.timestamp);
}

export const getSocialFeed = (): SocialPost[] => {
    // Filter to show posts from people I follow + maybe some featured
    return sessionPosts.filter(p => p.user.isFollowing);
};

export const getAllPosts = (): SocialPost[] => {
    return sessionPosts;
};

export const searchUsers = (query: string): SocialUser[] => {
    if (!query) return sessionUsers;
    const lower = query.toLowerCase();
    return sessionUsers.filter(u => 
        u.name.toLowerCase().includes(lower) || 
        u.handle.toLowerCase().includes(lower)
    );
};

export const followUser = (userId: string): void => {
    sessionUsers = sessionUsers.map(u => 
        u.id === userId ? { ...u, isFollowing: true } : u
    );
    // Update posts reference
    sessionPosts = sessionPosts.map(p => 
        p.userId === userId ? { ...p, user: { ...p.user, isFollowing: true } } : p
    );
};

export const unfollowUser = (userId: string): void => {
    sessionUsers = sessionUsers.map(u => 
        u.id === userId ? { ...u, isFollowing: false } : u
    );
    sessionPosts = sessionPosts.map(p => 
        p.userId === userId ? { ...p, user: { ...p.user, isFollowing: false } } : p
    );
};

export const likePost = (postId: string): void => {
    sessionPosts = sessionPosts.map(p => {
        if (p.id === postId) {
            return {
                ...p,
                isLiked: !p.isLiked,
                likes: p.isLiked ? p.likes - 1 : p.likes + 1
            };
        }
        return p;
    });
};

export const getPostLikers = (postId: string): SocialUser[] => {
    // Deterministic random subset based on postId chars to simulate likers
    // We mix followers, following, and others
    const likers: SocialUser[] = [];
    const seed = postId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    sessionUsers.forEach((u, index) => {
        // Simple pseudo-random check that is stable for the postId
        // Approx 2/3 of users will "like" a post in this mock
        if ((seed + index) % 3 !== 0) { 
            likers.push(u);
        }
    });
    return likers;
};

export const getPublicProfileStatus = (): boolean => {
    return localStorage.getItem('beast_social_public') === 'true';
};

export const setPublicProfileStatus = (isPublic: boolean): void => {
    localStorage.setItem('beast_social_public', String(isPublic));
};
