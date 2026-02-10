
import React, { useEffect, useRef } from 'react';
import { UserSettings } from '../types';

interface AestheticBackgroundProps {
  settings?: UserSettings;
}

const AestheticBackground: React.FC<AestheticBackgroundProps> = ({ settings }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mode = settings?.backgroundMode || 'particles';
  const customUrl = settings?.customBackgroundUrl;
  const noiseEnabled = settings?.aesthetics?.noise ?? true;
  const blurAmount = settings?.backgroundBlur || 0;

  useEffect(() => {
    // Only run canvas logic if NOT in custom mode (performance)
    if (mode === 'custom') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    let animationId: number;
    let particles: any[] = [];
    let drops: number[] = []; // For matrix

    // Initialize based on mode
    if (mode === 'particles' || mode === 'stars') {
      const count = mode === 'stars' ? 200 : 100;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (mode === 'stars' ? 0.05 : 0.2),
          vy: (Math.random() - 0.5) * (mode === 'stars' ? 0.05 : 0.2),
          size: Math.random() * (mode === 'stars' ? 1.2 : 1.5),
          alpha: Math.random() * 0.5 + 0.1
        });
      }
    } else if (mode === 'matrix') {
      const fontSize = 14;
      const columns = width / fontSize;
      for (let x = 0; x < columns; x++) drops[x] = 1;
    }

    const draw = () => {
      if (mode === 'matrix') {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.05)';
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      if (mode === 'particles' || mode === 'stars') {
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = mode === 'stars' ? `rgba(255, 255, 255, ${p.alpha})` : `rgba(200, 200, 200, ${p.alpha})`;
          ctx.fill();
        });
      } else if (mode === 'matrix') {
        const chars = '0123456789ABCDEF';
        ctx.fillStyle = '#0F0';
        ctx.font = '14px monospace';
        for (let i = 0; i < drops.length; i++) {
          const text = chars.charAt(Math.floor(Math.random() * chars.length));
          ctx.fillText(text, i * 14, drops[i] * 14);
          if (drops[i] * 14 > height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      if (mode === 'matrix') {
        const fontSize = 14;
        const columns = width / fontSize;
        drops = [];
        for (let x = 0; x < columns; x++) drops[x] = 1;
      }
    };

    window.addEventListener('resize', handleResize);
    animationId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [mode]);

  // Check if it's a video (supports URL extensions AND base64 video data)
  const isVideo = customUrl && (
    customUrl.endsWith('.mp4') || 
    customUrl.endsWith('.webm') || 
    customUrl.startsWith('data:video')
  );

  return (
    <>
      <div className="fixed inset-0 bg-[#050505] -z-[60]"></div>
      
      {/* Custom Background Support */}
      {mode === 'custom' && customUrl && (
        isVideo ? (
          <video 
            src={customUrl} 
            autoPlay 
            loop 
            muted 
            className="fixed inset-0 w-full h-full object-cover opacity-60 -z-[50]" 
            style={{ filter: `blur(${blurAmount}px)` }}
          />
        ) : (
          <div 
            className="fixed inset-0 bg-center bg-no-repeat opacity-60 -z-[50] transition-all duration-700" 
            style={{ 
              backgroundImage: `url("${customUrl}")`, 
              backgroundSize: 'cover',
              filter: `blur(${blurAmount}px)` 
            }}
          ></div>
        )
      )}

      {noiseEnabled && <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none -z-[30] mix-blend-overlay"></div>}
      
      {(mode !== 'custom') && (
        <canvas ref={canvasRef} className={`fixed inset-0 -z-[20] pointer-events-none ${mode === 'matrix' ? 'opacity-10 mix-blend-screen' : 'opacity-30'}`} />
      )}
      
      <div className="fixed inset-0 bg-radial-gradient from-transparent via-transparent to-black/80 pointer-events-none -z-[10]"></div>
    </>
  );
};

export default AestheticBackground;
