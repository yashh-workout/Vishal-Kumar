
import React, { useState, useEffect, useMemo } from 'react';
import { Search, Heart, Share2, Users, UserPlus, Check, Clock, Trophy, Dumbbell, Globe, Lock, MoreHorizontal, Zap, Copy, ChevronLeft, Utensils, Activity, Target, ArrowRight, X } from 'lucide-react';
import { SocialPost, SocialUser, Routine, WorkoutSession, MuscleGroup } from '../types';
import { getSocialFeed, getAllPosts, searchUsers, followUser, unfollowUser, likePost, getPostLikers, getPublicProfileStatus, setPublicProfileStatus } from '../services/social';
import { saveRoutine, getWorkouts, getExercises } from '../services/storage';
import WorkoutDetailModal from './WorkoutDetailModal';
import RoutineCreator from './RoutineCreator';

interface SocialViewProps {
    onNavigate: (tab: any) => void;
    onRoutineSaved?: () => void;
}

const SocialView: React.FC<SocialViewProps> = ({ onNavigate, onRoutineSaved }) => {
    const [view, setView] = useState<'feed' | 'discover'>('feed');
    const [feed, setFeed] = useState<SocialPost[]>([]);
    const [searchResults, setSearchResults] = useState<SocialUser[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    
    // Notifications State (Simulated)
    const [showCopyToast, setShowCopyToast] = useState(false);
    
    // Detailed View State
    const [selectedPost, setSelectedPost] = useState<SocialPost | null>(null);

    // Likes Modal State
    const [likesModalData, setLikesModalData] = useState<SocialUser[] | null>(null);

    // Import Routine State
    const [showRoutineCreator, setShowRoutineCreator] = useState(false);
    const [routineToImport, setRoutineToImport] = useState<Routine | null>(null);

    // Weekly Focus Data
    const [localWorkouts, setLocalWorkouts] = useState<WorkoutSession[]>([]);
    const [allExercises, setAllExercises] = useState(getExercises());

    useEffect(() => {
        loadData();
        setIsPublic(getPublicProfileStatus());
        setLocalWorkouts(getWorkouts());
        setAllExercises(getExercises());
    }, [view]);

    const loadData = () => {
        if (view === 'feed') {
            const data = getSocialFeed();
            if (data.length === 0) {
                setFeed([]); 
            } else {
                setFeed(data);
            }
        } else {
            setSearchResults(searchUsers(searchQuery));
        }
    };

    const handleSearch = (q: string) => {
        setSearchQuery(q);
        setSearchResults(searchUsers(q));
    };

    const handleFollow = (id: string) => {
        followUser(id);
        loadData(); 
    };

    const handleUnfollow = (id: string) => {
        unfollowUser(id);
        loadData();
    };

    const handleLike = (id: string, e: React.MouseEvent) => {
        e.stopPropagation(); 
        likePost(id);
        setFeed(prev => prev.map(p => 
            p.id === id ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p
        ));
    };

    const handleShowLikes = (id: string, e: React.MouseEvent) => {
        e.stopPropagation(); 
        const likers = getPostLikers(id);
        const networkLikers = likers.filter(u => u.isFollowing || u.isFollower);
        setLikesModalData(networkLikers);
    };

    const handleTogglePublic = () => {
        const newState = !isPublic;
        setIsPublic(newState);
        setPublicProfileStatus(newState);
    };

    const handleStealRoutine = (post: SocialPost, e: React.MouseEvent) => {
        e.stopPropagation(); 
        const importedExercises = post.rawExercises?.map(ex => {
            return {
                exerciseId: ex.exerciseId,
                targetSets: ex.sets.length > 0 ? ex.sets.length : 3,
                targetReps: '', 
                targetWeight: '', 
                targetRestSeconds: 90
            };
        }) || [];

        const newRoutine: Routine = {
            id: `imported_${Date.now()}`,
            name: `${post.user.name}'s ${post.workoutName}`,
            color: '#8b5cf6', 
            exercises: importedExercises
        };
        
        setRoutineToImport(newRoutine);
        setShowRoutineCreator(true);
    };

    const getSessionFromPost = (post: SocialPost): WorkoutSession => {
        return {
            id: post.id,
            name: post.workoutName,
            startTime: post.timestamp,
            durationSeconds: post.duration,
            volume: post.volume,
            energyLevel: post.energy,
            exercises: post.rawExercises || []
        };
    };

    // --- WEEKLY FOCUS LOGIC ---
    const weeklyStats = useMemo(() => {
        const now = new Date();
        const startOfWeek = new Date(now);
        const day = startOfWeek.getDay() || 7; 
        if (day !== 1) startOfWeek.setHours(-24 * (day - 1));
        else startOfWeek.setHours(0,0,0,0);

        const currentWeekWorkouts = localWorkouts.filter(w => w.startTime >= startOfWeek.getTime());
        
        return {
            workouts: currentWeekWorkouts.length
        };
    }, [localWorkouts]);

    return (
        <div className="flex flex-col h-full bg-zinc-950 pb-20 animate-in fade-in duration-300 relative">
            
            {/* Header */}
            <div className="px-4 py-4 bg-zinc-900/90 backdrop-blur-xl border-b border-zinc-800 flex items-center justify-between sticky top-0 z-20">
                <div className="flex items-center gap-3">
                    <button 
                      onClick={() => onNavigate('history')} 
                      className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-zinc-800"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <h2 className="text-xl font-black italic text-white tracking-tighter flex items-center gap-2">
                        <Users className="w-6 h-6 text-blue-500" /> COMMUNITY
                    </h2>
                </div>
                
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setView(view === 'feed' ? 'discover' : 'feed')}
                        className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
                    >
                        {view === 'feed' ? <Search className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                
                {/* Weekly Focus Widget (Static Image) */}
                {view === 'feed' && (
                    <div className="mx-4 mt-4 p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-2xl border border-blue-500/20 flex items-stretch justify-between shadow-lg relative overflow-hidden h-40">
                        
                        <div className="relative z-10 flex flex-col justify-center">
                            <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                                <Activity className="w-3 h-3" /> Your Week
                            </div>
                            <div className="flex items-end gap-1 mb-2">
                                <span className="text-3xl font-black text-white">{weeklyStats.workouts}</span>
                                <span className="text-xs font-bold text-zinc-500 mb-1">sessions</span>
                            </div>
                            <div className="text-xs font-medium text-zinc-400 max-w-[120px]">
                                Keep hitting those muscle groups!
                            </div>
                        </div>

                        {/* Static Anatomy Image */}
                        <div className="relative w-32 h-full flex items-center justify-center">
                            <img 
                                src="https://fitnessprogramer.com/wp-content/uploads/2021/02/Body-Base-Placeholder.png"
                                alt="Weekly Anatomy"
                                className="w-full h-full object-contain opacity-80 drop-shadow-[0_0_15px_rgba(59,130,246,0.3)] filter contrast-125"
                            />
                        </div>
                    </div>
                )}

                {/* Discover / Search View */}
                {view === 'discover' && (
                    <div className="p-4 space-y-4 animate-in slide-in-from-right-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-3.5 w-5 h-5 text-zinc-500" />
                            <input 
                                value={searchQuery}
                                onChange={e => handleSearch(e.target.value)}
                                placeholder="Search friends..."
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:border-blue-500 outline-none transition-colors"
                                autoFocus
                            />
                        </div>

                        <div className="space-y-3">
                            {searchResults.map(user => (
                                <div key={user.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                            {user.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-white">{user.name}</div>
                                            <div className="text-xs text-zinc-500 font-medium">{user.handle} • Lvl {user.level}</div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => user.isFollowing ? handleUnfollow(user.id) : handleFollow(user.id)}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all ${
                                            user.isFollowing 
                                            ? 'bg-zinc-800 text-zinc-400 hover:bg-red-900/20 hover:text-red-500' 
                                            : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20'
                                        }`}
                                    >
                                        {user.isFollowing ? 'Following' : 'Follow'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Feed View Content */}
                {view === 'feed' && (
                    <div className="pb-8 pt-4">
                        {/* Status Bar */}
                        <div className="px-4 py-3 bg-zinc-900/50 border-y border-zinc-800 flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${isPublic ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`}></div>
                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                                    {isPublic ? 'Profile Visible' : 'Private Mode'}
                                </span>
                            </div>
                            <button 
                                onClick={handleTogglePublic}
                                className={`text-[10px] font-bold px-2 py-1 rounded border transition-colors ${
                                    isPublic ? 'bg-emerald-900/20 text-emerald-500 border-emerald-500/30' : 'bg-zinc-800 text-zinc-500 border-zinc-700'
                                }`}
                            >
                                {isPublic ? 'GO PRIVATE' : 'GO PUBLIC'}
                            </button>
                        </div>

                        {feed.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                                <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mb-6 border border-zinc-800">
                                    <Users className="w-10 h-10 text-zinc-600" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Your Feed is Quiet</h3>
                                <p className="text-zinc-500 text-sm mb-6">Follow athletes to see their workouts, stats, and achievements here.</p>
                                <button 
                                    onClick={() => setView('discover')}
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors shadow-lg"
                                >
                                    Find Friends
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4 px-4">
                                {feed.map(post => (
                                    <div 
                                        key={post.id} 
                                        className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl animate-in slide-in-from-bottom-4 cursor-pointer hover:border-zinc-700 transition-colors active:scale-[0.99]"
                                        onClick={() => setSelectedPost(post)}
                                    >
                                        {/* Post Header */}
                                        <div className="p-4 flex items-center justify-between border-b border-zinc-800/50">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-600 flex items-center justify-center text-white font-bold border border-white/10">
                                                    {post.user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-white text-sm leading-tight">{post.user.name}</div>
                                                    <div className="text-[10px] text-zinc-500 font-bold uppercase flex items-center gap-1">
                                                        <span>{new Date(post.timestamp).toLocaleDateString()}</span>
                                                        <span>•</span>
                                                        <span className="text-blue-500">Lvl {post.user.level}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button className="text-zinc-600 hover:text-white p-1 rounded-full hover:bg-zinc-800 transition-colors" onClick={(e) => e.stopPropagation()}>
                                                <MoreHorizontal className="w-5 h-5"/>
                                            </button>
                                        </div>

                                        {/* Post Body */}
                                        <div className="p-5">
                                            <div className="flex items-center gap-2 mb-3">
                                                <h3 className="text-lg font-black italic text-white">{post.workoutName}</h3>
                                                {post.energy === 'high' && <Zap className="w-4 h-4 text-yellow-500 fill-current" />}
                                            </div>

                                            {/* Stats Badge Row */}
                                            <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-1">
                                                <div className="px-3 py-1.5 bg-zinc-950 rounded-lg border border-zinc-800 flex items-center gap-2 flex-shrink-0">
                                                    <Dumbbell className="w-3.5 h-3.5 text-blue-500" />
                                                    <span className="text-xs font-bold text-zinc-300">{post.volume.toLocaleString()} kg</span>
                                                </div>
                                                <div className="px-3 py-1.5 bg-zinc-950 rounded-lg border border-zinc-800 flex items-center gap-2 flex-shrink-0">
                                                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                                    <span className="text-xs font-bold text-zinc-300">{Math.floor(post.duration/60)} min</span>
                                                </div>
                                                {post.protein && (
                                                    <div className="px-3 py-1.5 bg-zinc-950 rounded-lg border border-zinc-800 flex items-center gap-2 flex-shrink-0">
                                                        <Utensils className="w-3.5 h-3.5 text-orange-500" />
                                                        <span className="text-xs font-bold text-zinc-300">{post.protein}g</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Highlight Exercises */}
                                            <div className="space-y-2 bg-zinc-950/50 rounded-xl p-3 border border-zinc-800/50 mb-4">
                                                {post.exercises.slice(0, 3).map((ex, i) => (
                                                    <div key={i} className="flex justify-between items-center text-sm">
                                                        <span className="font-medium text-zinc-400">{ex.name}</span>
                                                        <span className="font-bold text-zinc-200 text-xs">{ex.sets}</span>
                                                    </div>
                                                ))}
                                                {post.exercises.length > 3 && (
                                                    <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest pt-1">
                                                        + {post.exercises.length - 3} more
                                                    </div>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center justify-between pt-2">
                                                <div className="flex gap-4 items-center">
                                                    <div className="flex items-center gap-1.5 group/like">
                                                        <button 
                                                            onClick={(e) => handleLike(post.id, e)}
                                                            className={`p-1 rounded-full transition-colors ${post.isLiked ? 'text-red-500' : 'text-zinc-500 group-hover/like:text-zinc-300'}`}
                                                        >
                                                            <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                                                        </button>
                                                        <button
                                                            onClick={(e) => handleShowLikes(post.id, e)}
                                                            className="text-sm font-bold text-zinc-500 hover:text-white transition-colors"
                                                        >
                                                            {post.likes}
                                                        </button>
                                                    </div>
                                                </div>
                                                
                                                <button 
                                                    onClick={(e) => handleStealRoutine(post, e)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors"
                                                >
                                                    <Copy className="w-4 h-4" /> Save Routine
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Toast Notification */}
            {showCopyToast && (
                <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-white text-black px-4 py-2 rounded-full font-bold text-xs shadow-xl animate-in slide-in-from-bottom-2 fade-in flex items-center gap-2 z-50">
                    <Check className="w-4 h-4 text-emerald-600" /> Routine Saved to My Routines
                </div>
            )}

            {/* Detailed View Modal */}
            {selectedPost && (
                <WorkoutDetailModal 
                    workout={getSessionFromPost(selectedPost)} 
                    onClose={() => setSelectedPost(null)}
                    overrideProtein={selectedPost.protein}
                    overrideCalories={0} // Not mocked currently
                />
            )}

            {/* Likes List Modal */}
            {likesModalData && (
                <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setLikesModalData(null)}>
                    <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
                            <h3 className="font-black italic text-white text-lg uppercase tracking-tighter">LIKED BY</h3>
                            <button onClick={() => setLikesModalData(null)} className="p-1 text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-2">
                            {likesModalData.length === 0 ? (
                                <div className="p-8 text-center text-zinc-500 text-sm font-medium">
                                    No likes from your network yet.
                                </div>
                            ) : (
                                likesModalData.map(person => (
                                    <div key={person.id} className="p-4 bg-zinc-800/50 rounded-xl flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-600 flex items-center justify-center text-white font-bold border border-white/10">
                                                {person.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-white text-base">{person.name}</div>
                                                <div className="text-xs text-zinc-400 font-bold uppercase">{person.handle}</div>
                                            </div>
                                        </div>
                                        {person.isFollowing && (
                                            <div className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-bold rounded-full uppercase border border-blue-500/20">
                                                Following
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Routine Creator Modal for Imports */}
            {showRoutineCreator && (
                <RoutineCreator 
                    initialRoutine={routineToImport}
                    onClose={() => {
                        setShowRoutineCreator(false);
                        setRoutineToImport(null);
                    }}
                    onSave={() => {
                        setShowRoutineCreator(false);
                        setRoutineToImport(null);
                        if (onRoutineSaved) onRoutineSaved();
                        setShowCopyToast(true);
                        setTimeout(() => setShowCopyToast(false), 3000);
                    }}
                />
            )}
        </div>
    );
};

export default SocialView;
