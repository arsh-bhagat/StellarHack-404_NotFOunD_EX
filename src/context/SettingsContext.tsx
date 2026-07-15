import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { PlanetDef, LogEntry } from '../types';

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
}

const INITIAL_PLANETS: PlanetDef[] = [
  { 
    id: '1', 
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
    id: '2', 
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
    id: '3', 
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

const SettingsContext = createContext<SettingsState | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [planets, setPlanets] = useState<PlanetDef[]>(INITIAL_PLANETS);
  const [shipPrimaryColor, setShipPrimaryColor] = useState('text-primary'); // Using tailwind class 'text-primary' which resolves to cyan, but we can also use hex
  const [shipSecondaryColor, setShipSecondaryColor] = useState('text-blue-500');
  const [starSpeedMultiplier, setStarSpeedMultiplier] = useState(1);
  const [eventLog, setEventLog] = useState<LogEntry[]>([{ id: 'init', text: '[SYS] OS initialized. Awaiting commands.', timestamp: Date.now() }]);
  const [boundaryColor, setBoundaryColor] = useState('#00ffff');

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
      }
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
