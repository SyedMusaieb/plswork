
import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 'rain', name: 'Heavy Rain', url: 'https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg' },
  { id: 'drone', name: 'Deep Drone', url: 'https://actions.google.com/sounds/v1/science_fiction/space_station_ambience.ogg' },
  { id: 'traffic', name: 'Night City', url: 'https://actions.google.com/sounds/v1/transportation/highway_traffic.ogg' }
];

const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Playback failed:", error);
          setIsPlaying(false);
        });
      }
    }
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    const next = (currentTrackIndex + 1) % TRACKS.length;
    setCurrentTrackIndex(next);
  };

  useEffect(() => {
    if (audioRef.current) {
      // Ensure we stop before loading new source
      audioRef.current.pause();
      audioRef.current.load();
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
             console.error("Auto-play failed on track change:", error);
             setIsPlaying(false);
          });
        }
      }
    }
  }, [currentTrackIndex]);

  const handleError = (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    console.error("Audio resource failed to load:", e);
    setIsPlaying(false);
  };

  const currentTrack = TRACKS[currentTrackIndex];

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-10 duration-1000">
      <div className={`bg-zinc-950/80 backdrop-blur-md border border-zinc-800 rounded-full p-2 pr-6 flex items-center gap-4 shadow-2xl transition-all hover:border-zinc-700 ${isPlaying ? 'ring-1 ring-white/10' : ''}`}>
        <button 
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
        >
          {isPlaying ? (
             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
          ) : (
             <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          )}
        </button>
        
        <div className="flex flex-col min-w-[80px]">
          <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Ambiance</span>
          <div className="flex items-center gap-2 cursor-pointer" onClick={nextTrack}>
            <span className="text-xs font-mono text-white truncate">{currentTrack.name}</span>
            <svg className="w-3 h-3 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </div>
        </div>

        <audio 
          ref={audioRef} 
          src={currentTrack.url} 
          loop 
          onError={handleError}
          crossOrigin="anonymous"
        />
      </div>
    </div>
  );
};

export default MusicPlayer;
