import { useRef, useMemo, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

const STAR_COLORS = ['text-red-500', 'text-yellow-500', 'text-blue-500', 'text-white', 'text-cyan-400'];
const STAR_CHARS = ['.', '+', '*', '-', ':', '`', '\'', '"', 'x'];

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

export function StarLayer({ baseSpeed, count, isWarping }: { baseSpeed: number, count: number, isWarping: boolean }) {
  const { starSpeedMultiplier } = useSettings();
  const containerRef = useRef<HTMLDivElement>(null);
  const currentSpeed = useRef(baseSpeed * starSpeedMultiplier);
  const yRef = useRef(0);

  const stars = useMemo(() => Array.from({ length: count }).map((_, i) => ({
    id: i,
    char: STAR_CHARS[Math.floor(Math.random() * STAR_CHARS.length)],
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    top: `${Math.random() * 50}%`,
    left: `${Math.random() * 100}%`,
    opacity: 0.3 + Math.random() * 0.7,
  })), [count]);

  useEffect(() => {
    let req: number;
    let lastTime = performance.now();
    
    const animate = (time: number) => {
      const delta = (time - lastTime) / 16.66;
      lastTime = time;
      
      const adjustedBase = baseSpeed * starSpeedMultiplier;
      const targetSpeed = isWarping ? adjustedBase * 25 : adjustedBase;
      
      // Exponential smoothing for acceleration
      currentSpeed.current += (targetSpeed - currentSpeed.current) * 0.03;
      
      yRef.current += currentSpeed.current * delta;
      if (yRef.current > 50) {
        yRef.current -= 50;
      }
      
      if (containerRef.current) {
        containerRef.current.style.transform = `translateY(${yRef.current}%)`;
      }
      
      req = requestAnimationFrame(animate);
    };
    req = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(req);
  }, [isWarping, baseSpeed, starSpeedMultiplier]);

  return (
    <div 
      ref={containerRef}
      className="absolute top-[-100%] left-0 w-full h-[200%] pointer-events-none"
    >
      {stars.map(star => (
        <span key={`top-${star.id}`} className={cn("absolute", star.color)} style={{ top: star.top, left: star.left, opacity: star.opacity }}>
          {star.char}
        </span>
      ))}
      {stars.map(star => (
        <span key={`bot-${star.id}`} className={cn("absolute", star.color)} style={{ top: `calc(${star.top} + 50%)`, left: star.left, opacity: star.opacity }}>
          {star.char}
        </span>
      ))}
    </div>
  );
}
