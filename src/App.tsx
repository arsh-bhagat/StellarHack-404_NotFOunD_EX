import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dices } from 'lucide-react';

import type { AppState, PlanetDef } from './types';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { Ship } from './components/Ship';
import { Planet } from './components/Planet';
import { StarLayer } from './components/StarLayer';
import { SettingsPanel } from './components/SettingsPanel';

function AppContent() {
  const { 
    planets, eventLog, addLog, 
    boundaryColor, randomizeBoundaryColor,
    isEditMode, setIsEditMode,
    orbitMode, setOrbitMode,
    currentGalaxyIndex, switchGalaxy, isTransitioningGalaxy
  } = useSettings();
  
  const [showControls, setShowControls] = useState(false);
  const [appState, setAppState] = useState<AppState>('flight');
  const [targetPlanet, setTargetPlanet] = useState<PlanetDef | null>(null);
  const [zoomOrigin, setZoomOrigin] = useState<string>('50% 50%');
  
  const [typewriterText, setTypewriterText] = useState('');

  const viewportRef = useRef<HTMLDivElement>(null);
  
  const isWarpingOrTargeting = appState !== 'flight' && appState !== 'returning';

  useEffect(() => {
    addLog('[SYS] OS initialized. Awaiting commands.');
  }, []);

  const handlePlanetClick = (planet: PlanetDef, e: React.MouseEvent<HTMLDivElement>) => {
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

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden flex flex-col font-mono text-primary text-sm sm:text-base selection:bg-primary/30">
      <div className="fixed inset-0 z-50 pointer-events-none crt-overlay" />
      
      {/* Galaxy Transition Overlay */}
      <AnimatePresence>
        {isTransitioningGalaxy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 bg-black z-[100] pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Neon Matrix Boundary */}
      <div 
        className="absolute inset-2 sm:inset-4 z-50 pointer-events-none rounded-3xl border-2 transition-colors duration-500"
        style={{ 
          borderColor: boundaryColor, 
          boxShadow: `0 0 20px ${boundaryColor}30, inset 0 0 20px ${boundaryColor}30` 
        }}
      >
        <div className="absolute top-2 sm:top-4 left-3 sm:left-6 pointer-events-auto flex items-center space-x-3">
          <div className="flex flex-col">
            <h1 
              className="text-lg sm:text-2xl font-black italic tracking-tighter leading-none" 
              style={{ color: boundaryColor, textShadow: `0 0 10px ${boundaryColor}` }}
            >
              TERMINAL<span className="font-light">.OS</span>
            </h1>
            <span className="text-[10px] sm:text-xs uppercase tracking-widest opacity-70" style={{ color: boundaryColor }}>
              StellarHack-404_NotFOunD_EX
            </span>
            <button 
              onClick={() => setShowControls(!showControls)}
              className="mt-2 self-start flex items-center space-x-1 px-3 py-1 border border-current rounded text-xs sm:text-sm font-bold uppercase hover:bg-black/50 transition-colors cursor-pointer"
              style={{ color: boundaryColor, borderColor: `${boundaryColor}60` }}
            >
              <span>Galactic Controls</span>
            </button>
          </div>
          <button 
            onClick={randomizeBoundaryColor}
            className="p-1.5 rounded-full bg-black/50 hover:bg-black transition-colors border border-transparent hover:border-current cursor-pointer backdrop-blur-sm self-start mt-1"
            style={{ color: boundaryColor }}
            title="Recalibrate Matrix Color"
          >
            <Dices size={16} />
          </button>
          
          {isEditMode && (
            <button 
              onClick={() => {
                setIsEditMode(false);
                setOrbitMode('hover');
              }}
              className="ml-2 px-2 py-1 bg-primary/20 border border-primary rounded text-[10px] font-bold uppercase animate-pulse self-start mt-1 hover:bg-red-900/50 hover:border-red-500 hover:text-red-400 transition-colors cursor-pointer"
              title="Click to Disable Edit Mode"
            >
              [ EDIT MODE: ON ]
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
            className="absolute top-[90px] sm:top-[110px] left-3 sm:left-6 z-[60] p-5 bg-black/85 border rounded-lg backdrop-blur-md shadow-2xl flex flex-col space-y-4 min-w-[260px]"
            style={{ color: boundaryColor, borderColor: `${boundaryColor}60`, boxShadow: `0 0 15px ${boundaryColor}20` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest">Edit Mode</span>
              <button 
                onClick={() => {
                  const newMode = !isEditMode;
                  setIsEditMode(newMode);
                  if (!newMode) setOrbitMode('hover');
                }} 
                className={`px-3 py-1 text-sm border rounded transition-colors cursor-pointer font-bold ${isEditMode ? 'bg-current text-black border-current' : 'bg-transparent'}`}
                style={!isEditMode ? { borderColor: `${boundaryColor}60` } : {}}
              >
                {isEditMode ? 'ON' : 'OFF'}
              </button>
            </div>
            <p className="text-xs opacity-70 leading-relaxed border-b pb-3" style={{ borderColor: `${boundaryColor}30` }}>
              Enable to interactively modify planet trajectory and paths.
            </p>
            
            {isEditMode && (
              <div className="flex flex-col space-y-5">
                <div className="flex flex-col space-y-2">
                  <span className="text-xs uppercase font-bold tracking-wider opacity-90">Trajectory Pattern</span>
                  {(['hover', 'orbit-ship', 'wander'] as const).map(mode => (
                    <button 
                      key={mode} 
                      onClick={() => setOrbitMode(mode)}
                      className={`text-xs text-left px-3 py-2 rounded border transition-colors cursor-pointer tracking-wider ${orbitMode === mode ? 'bg-current text-black font-bold border-current' : 'bg-black/40 hover:bg-black/60'}`}
                      style={orbitMode !== mode ? { borderColor: `${boundaryColor}40` } : {}}
                    >
                      {mode === 'hover' ? 'DEFAULT HOVER' : mode === 'orbit-ship' ? 'ORBIT SHIP' : 'WANDERING'}
                    </button>
                  ))}
                </div>
                
                <div className="flex flex-col space-y-2 border-t pt-4" style={{ borderColor: `${boundaryColor}30` }}>
                  <span className="text-xs uppercase font-bold tracking-wider opacity-90">Galaxy Sector</span>
                  <div className="flex space-x-2">
                    {[0, 1, 2].map(idx => (
                      <button 
                        key={idx} 
                        onClick={() => switchGalaxy(idx)}
                        className={`flex-1 text-xs py-2 text-center rounded border transition-colors cursor-pointer font-bold ${currentGalaxyIndex === idx ? 'bg-current text-black border-current' : 'bg-black/40 hover:bg-black/60'}`}
                        style={currentGalaxyIndex !== idx ? { borderColor: `${boundaryColor}40` } : {}}
                      >
                        G-{idx+1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div ref={viewportRef} className="relative w-full h-full overflow-hidden bg-[#020202]">
        <SettingsPanel />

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
              
              <StarLayer baseSpeed={0.003} count={60} isWarping={isWarpingOrTargeting} />
              <StarLayer baseSpeed={0.010} count={40} isWarping={isWarpingOrTargeting} />
              <StarLayer baseSpeed={0.025} count={20} isWarping={isWarpingOrTargeting} />

              <div className="absolute inset-0 w-full h-full transform scale-[0.7]">
                <motion.div
                  initial={false}
                  animate={{ 
                    y: isWarpingOrTargeting ? -80 : 0, 
                  }}
                  transition={{ type: "spring", stiffness: 40, damping: 15 }}
                  className="absolute top-[65%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                >
                  <Ship />
                </motion.div>

                <div className="absolute inset-0 z-20">
                  {planets.map((planet, index) => (
                    <Planet 
                      key={`${planet.id}-${currentGalaxyIndex}`}
                      planet={planet}
                      appState={appState}
                      isTarget={targetPlanet?.id === planet.id}
                      onClick={(e) => handlePlanetClick(planet, e)}
                      orbitMode={orbitMode}
                      index={index}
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
              {targetPlanet.id === '2' ? (
                <EmergencyAlertsView onReturn={handleReturnToFlight} />
              ) : (
                <OfflineModuleView planetName={targetPlanet.name} onReturn={handleReturnToFlight} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Event Log */}
      <div className="absolute bottom-4 right-4 z-50 w-full max-w-sm pointer-events-none flex flex-col justify-end space-y-1">
        {appState === 'targeting' || appState === 'warping' ? (
          <div className="flex items-center text-planet2 glow-planet-2 mb-2 bg-black/60 p-1">
            <span>{typewriterText}</span>
            <span className="animate-pulse bg-planet2 w-2 h-4 ml-1"></span>
          </div>
        ) : null}
        
        <div className="flex-1 max-h-48 overflow-hidden flex flex-col justify-end space-y-1">
          {eventLog.map((log, idx) => {
            const isOld = idx < eventLog.length - 10;
            return (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: isOld ? 0.4 : 1, x: 0 }}
                key={log.id} 
                className="whitespace-pre-wrap break-words bg-black/40 border-l border-primary/30 pl-2 py-0.5 text-xs sm:text-sm drop-shadow-md"
              >
                {log.text}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

// Keep the App-View modules inline for simplicity, or we could extract them later.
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
