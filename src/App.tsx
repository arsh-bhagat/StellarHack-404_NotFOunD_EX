import React, { useState, useEffect, useRef, useMemo } from 'react';
import type { FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// --- TYPES ---
type AppState = 'flight' | 'targeting' | 'warping' | 'app-view' | 'returning';
type PlanetId = 1 | 2 | 3;

interface LogEntry {
  id: string;
  text: string;
  timestamp: number;
}

interface PlanetDef {
  id: PlanetId;
  name: string;
  colorClass: string;
  glowClass: string;
  hex: string;
  radius: number;
  type: 'earth' | 'ringed' | 'hologram';
  prefix: string;
  startX: number; // Percentage offset from center X
  startY: number; // Percentage offset from center Y
  speed: number;  // Hover speed multiplier
  scale: number;
  gradientClass: string;
}

// --- CONSTANTS ---
const PLANETS: PlanetDef[] = [
  { 
    id: 1, 
    name: 'RESOURCE MGT', 
    colorClass: 'text-planet1', 
    glowClass: 'glow-planet-1', 
    hex: '#39FF14', 
    radius: 14,
    type: 'earth',
    prefix: '[$]',
    startX: -30, 
    startY: -15,
    speed: 0.8,
    scale: 1,
    gradientClass: 'bg-gradient-to-b from-green-300 via-green-500 to-green-800',
  },
  { 
    id: 2, 
    name: 'EMERGENCY ALERTS', 
    colorClass: 'text-planet2', 
    glowClass: 'glow-planet-2', 
    hex: '#FF3B3B', 
    radius: 9,
    type: 'ringed',
    prefix: '[!]',
    startX: 35,
    startY: -35,
    speed: 1.2,
    scale: 1.2,
    gradientClass: 'bg-gradient-to-b from-red-500 via-yellow-500 to-purple-600',
  },
  { 
    id: 3, 
    name: 'DATA LAB', 
    colorClass: 'text-planet3', 
    glowClass: 'glow-planet-3', 
    hex: '#B24BF3', 
    radius: 10,
    type: 'hologram',
    prefix: '[D]',
    startX: 10,
    startY: 40,
    speed: 0.9,
    scale: 0.9,
    gradientClass: 'bg-gradient-to-b from-cyan-200 via-cyan-400 to-blue-600',
  },
];

const SHIP_HULL = 
`           _
          / \\
         /   \\
        /_____\\
       /=======\\
      (=========)
      |=========|
      |====_====|
      |== / \\ ==|
      |= / _ \\ =|
   _  |=| ( ) |=|
  /=\\ |=|     |=| /=\\
  |=| |=| USA |=| |=|
  |=| |=|  _  |=| |=|
  |=| |=| | | |=| |=|
  |=| |=| | | |=| |=|
  |=| |=| | | |=| |=|
  |=| |/  | |  \\| |=|
  |=|/    | |    \\|=|
  |=/NASA |_| NASA\\=|
  |(_______________)|
  |=| |_|__|__|_| |=|
  |=|   ( ) ( )   |=|
 /===\\           /===\\
|||||||         |||||||
-------         -------`;

const THRUSTER_FRAMES = [
` (~~~)           (~~~)`,
` {≈≈≈}           {≈≈≈}`
];

const STAR_COLORS = ['text-red-500', 'text-yellow-500', 'text-blue-500', 'text-white', 'text-cyan-400'];
const STAR_CHARS = ['.', '+', '*', '-', ':', '`', '\'', '"', 'x'];

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

// --- HOOKS ---
function usePlanetHover(planet: PlanetDef, isTargeting: boolean) {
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
      
      const hoverY = Math.sin(timeRef.current * 0.02) * 4; 
      const hoverX = Math.cos(timeRef.current * 0.015) * 2.5; 
      
      setPos({ 
        x: `${50 + planet.startX + hoverX}%`, 
        y: `${50 + planet.startY + hoverY}%` 
      });
      
      req = requestAnimationFrame(animate);
    };
    
    req = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(req);
  }, [planet, isTargeting]);

  useEffect(() => {
    setPos({ x: `${50 + planet.startX}%`, y: `${50 + planet.startY}%` });
  }, [planet.startX, planet.startY]);

  return pos;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('flight');
  const [targetPlanet, setTargetPlanet] = useState<PlanetDef | null>(null);
  const [zoomOrigin, setZoomOrigin] = useState<string>('50% 50%');
  
  const [eventLog, setEventLog] = useState<LogEntry[]>([]);
  const [cliInput, setCliInput] = useState('');
  const [typewriterText, setTypewriterText] = useState('');

  const viewportRef = useRef<HTMLDivElement>(null);
  
  const isWarpingOrTargeting = appState !== 'flight' && appState !== 'returning';

  const addLog = (text: string) => {
    setEventLog((prev) => [...prev.slice(-40), { id: Math.random().toString(), text, timestamp: Date.now() }]);
  };

  useEffect(() => {
    addLog('[SYS] OS initialized. Awaiting commands.');
  }, []);

  const handlePlanetClick = (e: React.MouseEvent<HTMLDivElement>, planet: PlanetDef) => {
    if (appState !== 'flight') return;

    const planetRect = e.currentTarget.getBoundingClientRect();
    if (viewportRef.current) {
      const viewportRect = viewportRef.current.getBoundingClientRect();
      const originX = planetRect.left + planetRect.width / 2 - viewportRect.left;
      const originY = planetRect.top + planetRect.height / 2 - viewportRect.top;
      setZoomOrigin(`${originX}px ${originY}px`);
    }

    setTargetPlanet(planet);
    setAppState('targeting');
    addLog(`[SYS] Target lock confirmed: ${planet.name}`);

    const msg = '> INITIATING WARP SEQUENCE...';
    let i = 0;
    setTypewriterText('');
    const interval = setInterval(() => {
      setTypewriterText(msg.slice(0, i + 1));
      i++;
      if (i >= msg.length) {
        clearInterval(interval);
        setTimeout(() => setAppState('warping'), 200); 
      }
    }, 25);
  };

  const handleReturnToFlight = () => {
    setAppState('returning');
    addLog('[SYS] Flight systems resumed.');
    setTypewriterText('');
    
    setTimeout(() => {
      setAppState('flight');
      setTargetPlanet(null);
    }, 300); 
  };

  const handleCliSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (appState !== 'flight' || !cliInput.trim()) return;
    addLog(`[USER] ${cliInput}`);
    setCliInput('');
  };

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden flex flex-col font-mono text-primary text-sm sm:text-base selection:bg-primary/30">
      
      <div className="fixed inset-0 z-50 pointer-events-none crt-overlay" />

      {/* Top 75% - Viewport */}
      <div 
        ref={viewportRef}
        className="relative w-full h-[75%] border-b border-primary/30 overflow-hidden bg-[#020202]"
      >
        <AnimatePresence>
          {(appState === 'flight' || appState === 'targeting' || appState === 'warping' || appState === 'returning') && (
            <motion.div
              initial={false}
              animate={{ 
                scale: appState === 'warping' ? 50 : 1,
                opacity: appState === 'returning' ? 1 : 1
              }}
              transition={{ 
                scale: { duration: 0.9, ease: [0.76, 0, 0.24, 1] },
                opacity: { duration: 0 } 
              }}
              style={{ transformOrigin: zoomOrigin }}
              className="absolute inset-0 w-full h-full"
              onAnimationComplete={() => {
                if (appState === 'warping') {
                  setAppState('app-view');
                }
              }}
            >
              
              {/* Vertical Parallax Starfield (Full Screen) */}
              <StarLayer baseSpeed={0.003} count={60} isWarping={isWarpingOrTargeting} />
              <StarLayer baseSpeed={0.010} count={40} isWarping={isWarpingOrTargeting} />
              <StarLayer baseSpeed={0.025} count={20} isWarping={isWarpingOrTargeting} />

              {/* Inner Universe - Scaled down 30% */}
              <div className="absolute inset-0 w-full h-full transform scale-[0.7]">
                
                {/* Ship */}
                <motion.div
                  initial={false}
                  animate={{ 
                    y: isWarpingOrTargeting ? -80 : 0, 
                  }}
                  transition={{ type: "spring", stiffness: 40, damping: 15 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                >
                  <Ship />
                </motion.div>

                {/* Planets */}
                <div className="absolute inset-0 z-20">
                  {PLANETS.map((planet) => (
                    <Planet 
                      key={planet.id}
                      planet={planet}
                      appState={appState}
                      isTarget={targetPlanet?.id === planet.id}
                      onClick={(e) => handlePlanetClick(e, planet)}
                    />
                  ))}
                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {appState === 'warping' && targetPlanet && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.7, duration: 0.2 }}
              className="absolute inset-0 pointer-events-none z-30"
              style={{ backgroundColor: targetPlanet.hex }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {appState === 'app-view' && targetPlanet && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 z-40 bg-[#050505] p-4 flex flex-col"
            >
              {targetPlanet.id === 2 ? (
                <EmergencyAlertsView onReturn={handleReturnToFlight} />
              ) : (
                <OfflineModuleView planetName={targetPlanet.name} onReturn={handleReturnToFlight} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom 25% */}
      <div className="w-full h-[25%] flex border-t border-primary/30">
        <div className="w-1/2 h-full border-r border-primary/30 p-4 flex flex-col">
          <div className="mb-2 uppercase opacity-50 tracking-widest text-xs">/usr/navigator/cli</div>
          <div className="flex-1 overflow-hidden flex flex-col justify-end">
            {appState === 'targeting' || appState === 'warping' ? (
              <div className="flex items-center text-planet2 glow-planet-2 mb-2">
                <span className="mr-2"></span>
                <span>{typewriterText}</span>
                <span className="animate-pulse bg-planet2 w-2 h-4 ml-1"></span>
              </div>
            ) : null}
            
            <form onSubmit={handleCliSubmit} className="flex items-center">
              <span className="mr-2">&gt;</span>
              <input
                type="text"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                disabled={appState !== 'flight'}
                className="bg-transparent outline-none border-none flex-1 text-primary placeholder-primary/30"
                autoFocus
                spellCheck={false}
              />
              {appState === 'flight' && (
                 <span className="animate-pulse bg-primary w-2 h-4 ml-1"></span>
              )}
            </form>
          </div>
        </div>

        <div className="w-1/2 h-full p-4 flex flex-col">
          <div className="mb-2 uppercase opacity-50 tracking-widest text-xs">Event Log</div>
          <div className="flex-1 overflow-y-auto flex flex-col justify-end space-y-1 pr-2 pb-2">
            {eventLog.map((log, idx) => {
              const isOld = idx < eventLog.length - 10;
              return (
                <div 
                  key={log.id} 
                  className={cn("whitespace-pre-wrap break-words", isOld ? "opacity-40" : "opacity-100")}
                >
                  {log.text}
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}

// --- SUB-COMPONENTS ---

function StarLayer({ baseSpeed, count, isWarping }: { baseSpeed: number, count: number, isWarping: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const currentSpeed = useRef(baseSpeed);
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
      
      const targetSpeed = isWarping ? baseSpeed * 25 : baseSpeed;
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
  }, [isWarping, baseSpeed]);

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

function Ship() {
  const [frame, setFrame] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setFrame(f => (f + 1) % THRUSTER_FRAMES.length);
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center">
      <pre className="text-primary glow-primary font-bold text-left leading-none text-[8px] sm:text-[10px]">
        {SHIP_HULL}
      </pre>
      <pre className="text-blue-500 glow-blue font-bold text-left leading-none text-[8px] sm:text-[10px]">
        {THRUSTER_FRAMES[frame]}
      </pre>
    </div>
  );
}

function AsciiPlanet({ radius, type, gradientClass }: { radius: number, type: 'earth' | 'ringed' | 'hologram', gradientClass: string }) {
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

function Planet({ planet, appState, isTarget, onClick }: { 
  planet: PlanetDef, 
  appState: AppState, 
  isTarget: boolean,
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void 
}) {
  const isFlight = appState === 'flight';
  const pos = usePlanetHover(planet, appState !== 'flight');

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

function EmergencyAlertsView({ onReturn }: { onReturn: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(p => (p < 100 ? p + 2 : 100));
    }, 50);
    return () => clearInterval(timer);
  }, []);

  const bar = '='.repeat(Math.floor(progress / 4)) + '-'.repeat(25 - Math.floor(progress / 4));

  return (
    <div className="flex-1 flex flex-col justify-center items-center text-planet2 glow-planet-2 border border-planet2/30 p-8">
      <h1 className="text-3xl font-bold mb-8 uppercase tracking-widest">[ SYSTEM OVERRIDE ]</h1>
      <div className="w-full max-w-2xl bg-black/50 p-6 border border-planet2/20 mb-8 font-mono text-left">
        <div className="opacity-70 mb-2">{'>'} WARNING: CRITICAL REACTOR INSTABILITY DETECTED</div>
        <div className="opacity-70 mb-2">{'>'} INITIATING EMERGENCY PATCH DEPLOYMENT...</div>
        <div className="mt-6 mb-2">PATCH PROGRESS: [{bar}] {progress}%</div>
        {progress === 100 && (
          <div className="text-planet1 glow-planet-1 mt-4">{'>'} DEPLOYMENT SUCCESSFUL. CORE STABILIZED.</div>
        )}
      </div>
      
      <button 
        onClick={onReturn}
        className="mt-auto self-end text-xl hover:text-white hover:glow-primary transition-colors focus:outline-none cursor-pointer"
      >
        [ RETURN TO FLIGHT ]
      </button>
    </div>
  );
}

function OfflineModuleView({ planetName, onReturn }: { planetName: string, onReturn: () => void }) {
  return (
    <div className="flex-1 flex flex-col justify-center items-center text-primary glow-primary border border-primary/30 p-8">
      <h1 className="text-2xl font-bold mb-4 uppercase">{planetName}</h1>
      <div className="text-planet2 glow-planet-2 text-xl mb-8 animate-pulse">
        [ MODULE OFFLINE — RESOURCE MGT NOT YET COMPILED ]
      </div>
      <button 
        onClick={onReturn}
        className="mt-auto self-end text-xl hover:text-white transition-colors focus:outline-none cursor-pointer"
      >
        [ RETURN TO FLIGHT ]
      </button>
    </div>
  );
}
