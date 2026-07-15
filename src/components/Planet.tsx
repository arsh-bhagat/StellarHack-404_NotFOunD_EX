import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AppState, PlanetDef, OrbitMode } from '../types';

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

export function AsciiPlanet({ radius, type, gradientClass }: { radius: number, type: 'earth' | 'ringed' | 'hologram', gradientClass: string }) {
  const ascii = useMemo(() => {
    if (type === 'earth') {
      const chars = " .:-=+*#%@";
      const L = { x: -0.9, y: 0, z: 0.4 }; 
      const L_len = Math.sqrt(L.x*L.x + L.y*L.y + L.z*L.z);
      L.x /= L_len; L.y /= L_len; L.z /= L_len;

      let result = '';
      for (let y = -radius; y <= radius; y++) {
        let row = '';
        for (let x = -radius * 2; x <= radius * 2; x++) {
          const nx = x * 0.5;
          const ny = y;
          const r2 = nx*nx + ny*ny;
          const R2 = radius * radius;
          
          if (r2 <= R2) {
            const nz = Math.sqrt(R2 - r2);
            const N = { x: nx/radius, y: ny/radius, z: nz/radius };
            const dot = N.x * L.x + N.y * L.y + N.z * L.z;
            
            if (dot > 0.1) {
              const charIdx = Math.floor(Math.pow(dot, 0.7) * (chars.length - 1));
              row += chars[Math.max(0, Math.min(chars.length - 1, charIdx))];
            } else {
              if (r2 > R2 * 0.8) {
                if (nx > 0) {
                   if (ny < -radius * 0.5) row += '\\';
                   else if (ny > radius * 0.5) row += '/';
                   else row += '|';
                } else {
                   row += ' ';
                }
              } else {
                row += ' ';
              }
            }
          } else {
            row += ' ';
          }
        }
        result += row + '\n';
      }
      return result;
    }
    
    if (type === 'ringed') {
      const chars = " :=+*#%@";
      let result = '';
      for (let y = -radius - 4; y <= radius + 4; y++) {
        let row = '';
        for (let x = -radius * 3; x <= radius * 3; x++) {
          const nx = x * 0.5;
          const ny = y;
          const r2 = nx*nx + ny*ny;
          const R2 = radius * radius;
          
          const ringInner = (nx*nx) / Math.pow(radius * 1.5, 2) + (ny*ny) / Math.pow(radius * 0.4, 2);
          const ringOuter = (nx*nx) / Math.pow(radius * 2.2, 2) + (ny*ny) / Math.pow(radius * 0.6, 2);
          
          const isRing = ringInner > 1 && ringOuter < 1;
          const isRingFront = isRing && ny >= -nx * 0.1; 
          const isRingBack = isRing && ny < -nx * 0.1;
          const isSphere = r2 <= R2;
          
          if (isRingFront) {
            row += Math.random() > 0.5 ? '=' : '~';
          } else if (isSphere) {
            const dot = (-nx - ny) / (radius * 1.414);
            if (dot > 0.2) {
              row += chars[Math.floor(Math.random() * chars.length)];
            } else {
               row += '.';
            }
          } else if (isRingBack) {
            row += Math.random() > 0.5 ? '-' : '.';
          } else {
            row += ' ';
          }
        }
        result += row + '\n';
      }
      return result;
    }

    if (type === 'hologram') {
      let result = '';
      for (let y = -radius; y <= radius; y++) {
        let row = '';
        for (let x = -radius * 2; x <= radius * 2; x++) {
          const nx = x * 0.5;
          const ny = y;
          const r2 = nx*nx + ny*ny;
          const R2 = radius * radius;
          if (r2 <= R2) {
             const isEdge = r2 > R2 * 0.8;
             if (isEdge) {
                row += 'O';
             } else if (Math.abs(x) % 8 === 0 || Math.abs(y) % 4 === 0) {
                row += '+';
             } else {
                row += ' ';
             }
          } else {
            row += ' ';
          }
        }
        result += row + '\n';
      }
      return result;
    }

    return '';
  }, [radius, type]);

  return (
    <pre className={cn("leading-none text-[8px] sm:text-[10px] font-bold text-center", gradientClass)} 
         style={{ WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', color: 'transparent' }}>
      {ascii}
    </pre>
  );
}

function usePlanetHover(planet: PlanetDef, isTargeting: boolean, orbitMode: OrbitMode, index: number) {
  const [pos, setPos] = useState({ x: '50%', y: '50%' });
  const timeRef = useRef(Math.random() * 100); 
  
  useEffect(() => {
    if (isTargeting) return;
    
    let req: number;
    let lastTime = performance.now();
    
    const animate = (time: number) => {
      const delta = (time - lastTime) / 16.66;
      lastTime = time;
      
      timeRef.current += planet.speed * delta;
      const t = timeRef.current;
      
      let hoverX = 0;
      let hoverY = 0;
      let baseX = 50 + planet.startX;
      let baseY = 50 + planet.startY;

      if (orbitMode === 'hover') {
        hoverY = Math.sin(t * 0.02) * 4; 
        hoverX = Math.cos(t * 0.015) * 2.5;
      } else if (orbitMode === 'orbit-ship') {
        // Ship is roughly at 50%, 65% in the container
        baseX = 50;
        baseY = 65;
        // Calculate orbit radius based on planet's intended start distance or just its index
        const orbitRadius = 25 + index * 10;
        // Use slower speed for orbit
        hoverX = Math.cos(t * 0.005 + index * Math.PI/2) * orbitRadius;
        hoverY = Math.sin(t * 0.005 + index * Math.PI/2) * orbitRadius * 0.6; // Elliptical 
      } else if (orbitMode === 'wander') {
        // Sweeping Lissajous curve across the whole screen
        baseX = 50;
        baseY = 50;
        hoverX = Math.sin(t * 0.003 + index) * 30;
        hoverY = Math.sin(t * 0.002 + index) * 25;
      }
      
      setPos({ 
        x: `${baseX + hoverX}%`, 
        y: `${baseY + hoverY}%` 
      });
      
      req = requestAnimationFrame(animate);
    };
    
    req = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(req);
  }, [planet, isTargeting, orbitMode, index]);

  useEffect(() => {
    if (orbitMode === 'hover') {
      setPos({ x: `${50 + planet.startX}%`, y: `${50 + planet.startY}%` });
    }
  }, [planet.startX, planet.startY, orbitMode]);

  return pos;
}

export function Planet({ planet, appState, isTarget, onClick, orbitMode, index }: { 
  planet: PlanetDef, 
  appState: AppState, 
  isTarget: boolean,
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void,
  orbitMode: OrbitMode,
  index: number
}) {
  const isFlight = appState === 'flight';
  const pos = usePlanetHover(planet, appState !== 'flight', orbitMode, index);

  return (
    <motion.div
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2",
        isFlight ? "cursor-pointer" : "pointer-events-none"
      )}
      style={{
        left: pos.x,
        top: pos.y,
        scale: planet.scale,
      }}
    >
      <motion.div
        whileHover={isFlight ? { scale: 1.05 } : {}}
        onClick={onClick}
        className="group flex flex-col items-center relative"
      >
        <AsciiPlanet radius={planet.radius} type={planet.type} gradientClass={planet.gradientClass} />

        <div className={cn("mt-4 text-[10px] sm:text-xs font-mono font-bold tracking-widest text-center", planet.colorClass, planet.glowClass)}>
          [cite: {planet.prefix} {planet.name}]
        </div>

        <AnimatePresence>
          {isTarget && appState !== 'flight' && (
            <motion.div
              initial={{ opacity: 0, scale: 1.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div style={{ borderColor: planet.hex }} className={cn("absolute w-[160%] h-[160%] min-w-[140px] min-h-[140px] rounded-full border-[2px] border-dashed animate-spin-slow opacity-80", planet.glowClass)} />
              <div style={{ borderColor: planet.hex }} className={cn("absolute w-[120%] h-[120%] min-w-[90px] min-h-[90px] rounded-full border border-dotted animate-spin-reverse-slow opacity-60", planet.glowClass)} />
              <span style={{ color: planet.hex }} className={cn("absolute font-bold text-2xl drop-shadow-md", planet.glowClass)}>+</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
