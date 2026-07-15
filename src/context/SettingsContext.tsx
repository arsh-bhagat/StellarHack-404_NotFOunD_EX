import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { PlanetDef, LogEntry, OrbitMode } from '../types';

export interface SettingsState {
  planets: PlanetDef[];
  addPlanet: (planet: PlanetDef) => void;
  updatePlanet: (id: string, updates: Partial<PlanetDef>) => void;
  removePlanet: (id: string) => void;
  
  shipPrimaryColor: string;
  setShipPrimaryColor: (color: string) => void;
  shipSecondaryColor: string;
  setShipSecondaryColor: (color: string) => void;
  
  starSpeedMultiplier: number;
  setStarSpeedMultiplier: (val: number) => void;
  
  eventLog: LogEntry[];
  addLog: (text: string) => void;

  boundaryColor: string;
  randomizeBoundaryColor: () => void;

  isEditMode: boolean;
  setIsEditMode: (val: boolean) => void;
  orbitMode: OrbitMode;
  setOrbitMode: (mode: OrbitMode) => void;
  
  currentGalaxyIndex: number;
  switchGalaxy: (index: number) => void;
  isTransitioningGalaxy: boolean;
}

const GALAXY_ALPHA: PlanetDef[] = [
  { 
    id: 'a1', name: 'RESOURCE MGT', colorClass: 'text-planet1', glowClass: 'glow-planet-1', 
    hex: '#39FF14', radius: 10, type: 'earth', prefix: '[$]',
    startX: -30, startY: -25, speed: 0.8, scale: 0.8,
    gradientClass: 'bg-gradient-to-b from-green-300 via-green-500 to-green-800',
  },
  { 
    id: 'a2', name: 'EMERGENCY ALERTS', colorClass: 'text-planet2', glowClass: 'glow-planet-2', 
    hex: '#FF3B3B', radius: 6, type: 'ringed', prefix: '[!]',
    startX: 35, startY: -30, speed: 1.2, scale: 0.9,
    gradientClass: 'bg-gradient-to-b from-red-500 via-yellow-500 to-purple-600',
  },
  { 
    id: 'a3', name: 'DATA LAB', colorClass: 'text-planet3', glowClass: 'glow-planet-3', 
    hex: '#B24BF3', radius: 7, type: 'hologram', prefix: '[D]',
    startX: 20, startY: 25, speed: 0.9, scale: 0.75,
    gradientClass: 'bg-gradient-to-b from-cyan-200 via-cyan-400 to-blue-600',
  },
];

const GALAXY_BETA: PlanetDef[] = [
  { 
    id: 'b1', name: 'CRIMSON FORGE', colorClass: 'text-red-500', glowClass: 'glow-planet-2', 
    hex: '#FF2222', radius: 12, type: 'earth', prefix: '[F]',
    startX: -40, startY: 20, speed: 0.5, scale: 0.9,
    gradientClass: 'bg-gradient-to-b from-red-400 via-red-600 to-red-900',
  },
  { 
    id: 'b2', name: 'GOLDEN ARCHIVE', colorClass: 'text-yellow-400', glowClass: 'glow-planet-2', 
    hex: '#FFD700', radius: 7, type: 'ringed', prefix: '[A]',
    startX: -10, startY: 35, speed: 1.5, scale: 0.8,
    gradientClass: 'bg-gradient-to-b from-yellow-200 via-yellow-500 to-orange-600',
  }
];

const GALAXY_GAMMA: PlanetDef[] = [
  { 
    id: 'g1', name: 'VOID TERMINAL', colorClass: 'text-cyan-500', glowClass: 'glow-primary', 
    hex: '#00FFFF', radius: 8, type: 'hologram', prefix: '[V]',
    startX: 0, startY: -40, speed: 0.3, scale: 1,
    gradientClass: 'bg-gradient-to-b from-white via-cyan-400 to-blue-900',
  },
  { 
    id: 'g2', name: 'ICE QUARRY', colorClass: 'text-blue-300', glowClass: 'glow-primary', 
    hex: '#88CCFF', radius: 10, type: 'earth', prefix: '[Q]',
    startX: -35, startY: -10, speed: 0.6, scale: 0.85,
    gradientClass: 'bg-gradient-to-b from-blue-100 via-blue-400 to-indigo-900',
  },
  { 
    id: 'g3', name: 'GLITCH NODE', colorClass: 'text-purple-400', glowClass: 'glow-planet-3', 
    hex: '#AA55FF', radius: 5, type: 'hologram', prefix: '[N]',
    startX: 30, startY: 15, speed: 2.0, scale: 0.7,
    gradientClass: 'bg-gradient-to-b from-fuchsia-300 via-purple-500 to-purple-900',
  }
];

const GALAXIES = [GALAXY_ALPHA, GALAXY_BETA, GALAXY_GAMMA];

const SettingsContext = createContext<SettingsState | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currentGalaxyIndex, setCurrentGalaxyIndex] = useState(0);
  const [planets, setPlanets] = useState<PlanetDef[]>(GALAXIES[0]);
  const [shipPrimaryColor, setShipPrimaryColor] = useState('text-primary'); // Using tailwind class 'text-primary' which resolves to cyan, but we can also use hex
  const [shipSecondaryColor, setShipSecondaryColor] = useState('text-blue-500');
  const [starSpeedMultiplier, setStarSpeedMultiplier] = useState(1);
  const [eventLog, setEventLog] = useState<LogEntry[]>([{ id: 'init', text: '[SYS] OS initialized. Awaiting commands.', timestamp: Date.now() }]);
  const [boundaryColor, setBoundaryColor] = useState('#00ffff');
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [orbitMode, setOrbitMode] = useState<OrbitMode>('hover');
  const [isTransitioningGalaxy, setIsTransitioningGalaxy] = useState(false);

  const switchGalaxy = (index: number) => {
    if (index === currentGalaxyIndex || isTransitioningGalaxy) return;
    setIsTransitioningGalaxy(true);
    addLog(`[SYS_CFG] INITIATING WARP TO GALAXY SECTOR 0${index + 1}...`);
    
    // Halfway through the 1000ms transition, swap the planets
    setTimeout(() => {
      setPlanets(GALAXIES[index]);
      setCurrentGalaxyIndex(index);
    }, 500);

    setTimeout(() => {
      setIsTransitioningGalaxy(false);
      addLog(`[SYS_CFG] ARRIVED IN SECTOR 0${index + 1}.`);
    }, 1000);
  };

  const addLog = (text: string) => {
    setEventLog((prev) => [...prev.slice(-40), { id: Math.random().toString(), text, timestamp: Date.now() }]);
  };

  const addPlanet = (planet: PlanetDef) => {
    setPlanets((prev) => [...prev, planet]);
  };

  const updatePlanet = (id: string, updates: Partial<PlanetDef>) => {
    setPlanets((prev) => 
      prev.map(p => p.id === id ? { ...p, ...updates } : p)
    );
  };

  const removePlanet = (id: string) => {
    setPlanets((prev) => prev.filter(p => p.id !== id));
  };

  return (
    <SettingsContext.Provider value={{
      planets,
      addPlanet,
      updatePlanet,
      removePlanet,
      shipPrimaryColor,
      setShipPrimaryColor,
      shipSecondaryColor,
      setShipSecondaryColor,
      starSpeedMultiplier,
      setStarSpeedMultiplier,
      eventLog,
      addLog,
      boundaryColor,
      randomizeBoundaryColor: () => {
        const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
        setBoundaryColor(randomColor);
        addLog(`[SYS_CFG] STRUCTURAL BOUNDARY RECALIBRATED TO ${randomColor.toUpperCase()}`);
      },
      isEditMode,
      setIsEditMode,
      orbitMode,
      setOrbitMode,
      currentGalaxyIndex,
      switchGalaxy,
      isTransitioningGalaxy
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
