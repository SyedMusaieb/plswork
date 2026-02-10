
import React, { useState, useEffect } from 'react';
import { ViewMode, UserSettings } from '../types';

interface VisualCompanionProps {
  mode: ViewMode;
  showPoolSession: boolean;
  settings: UserSettings;
  onUpdateSettings?: (newSettings: Partial<UserSettings>) => void;
}

const VisualCompanion: React.FC<VisualCompanionProps> = ({ mode, showPoolSession, settings }) => {
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  
  // Initialize from settings
  useEffect(() => {
    if (!settings.use3DCompanion) return;
    
    // Cast to any to allow property access safely
    const images = (settings.companionImages || {}) as any;
    let urls: string[] = [];

    const getDefault = (arr: string[] | undefined) => (arr && arr.length > 0) ? arr : images.default;

    // CONTEXT AWARE SELECTION
    if (showPoolSession) {
        urls = images.pool?.length ? images.pool : getDefault(images.default);
    } else {
        switch (mode) {
            case 'dsa':
            case 'manim':
                urls = images.coding?.length ? images.coding : getDefault(images.default);
                break;
            case 'pomodoro':
            case 'exam':
            case 'flashcards':
            case 'knowledge':
                urls = images.studying?.length ? images.studying : getDefault(images.default);
                break;
            case 'bedtime':
                urls = images.sleeping?.length ? images.sleeping : getDefault(images.default);
                break;
            case 'journal':
            case 'schedule':
                urls = images.reading?.length ? images.reading : getDefault(images.default);
                break;
            default:
                urls = getDefault(images.default);
                break;
        }
    }

    if (urls && urls.length > 0) {
      if (!urls.includes(currentUrl)) {
         const random = urls[Math.floor(Math.random() * urls.length)];
         setCurrentUrl(random);
         setMediaError(false);
      }
    } else {
      setCurrentUrl("");
    }
    
    setTimeout(() => setIsVisible(true), 100);
  }, [mode, showPoolSession, settings]);

  if (!settings.use3DCompanion) return null;
  if (!currentUrl && !mediaError) return null;

  const isVideo = currentUrl.endsWith('.mp4') || currentUrl.endsWith('.webm') || currentUrl.includes('.mp4?') || currentUrl.includes('.webm?');
  const blendMode = settings.companionBlendMode || 'screen';

  return (
    <div 
        className={`fixed bottom-0 right-0 z-10 transition-opacity duration-1000 ease-in-out pointer-events-none ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        style={{
          width: '500px',
          height: '500px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
          maxWidth: '50vw', 
          maxHeight: '50vh',
        }}
    >
      <div className="relative w-full h-full flex items-end justify-end group">
        <style>{`
          @keyframes breathe {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-3px) scale(1.005); }
          }
          .companion-breathe {
            animation: breathe 6s ease-in-out infinite;
            will-change: transform;
          }
        `}</style>

        {/* Holographic Base Glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-12 bg-cyan-500/10 blur-xl rounded-full"></div>

        {!mediaError && currentUrl && (
            isVideo ? (
              <video
                key={currentUrl}
                src={currentUrl}
                autoPlay
                loop
                muted
                playsInline
                onError={() => setMediaError(true)}
                className="max-w-full max-h-full object-contain object-bottom companion-breathe"
                style={{ 
                    maskImage: 'linear-gradient(to top, transparent 0%, black 15%, black 100%)',
                    WebkitMaskImage: 'linear-gradient(to top, transparent 0%, black 15%, black 100%)',
                    mixBlendMode: blendMode
                }}
              />
            ) : (
              <img 
                key={currentUrl}
                src={currentUrl} 
                alt="Companion" 
                onError={() => setMediaError(true)}
                className="max-w-full max-h-full object-contain object-bottom companion-breathe"
                style={{ 
                    maskImage: 'linear-gradient(to top, transparent 0%, black 15%, black 100%)',
                    WebkitMaskImage: 'linear-gradient(to top, transparent 0%, black 15%, black 100%)',
                    mixBlendMode: blendMode
                }}
              />
            )
        )}
      </div>
    </div>
  );
};

export default VisualCompanion;
