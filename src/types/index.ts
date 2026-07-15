export type AppState = 'flight' | 'targeting' | 'warping' | 'app-view' | 'returning';

export type OrbitMode = 'hover' | 'orbit-ship' | 'wander';

export type PlanetType = 'earth' | 'ringed' | 'hologram';

export interface PlanetDef {
  id: string;
  name: string;
  colorClass: string;
  glowClass: string;
  hex: string;
  radius: number;
  type: PlanetType;
  prefix: string;
  startX: number; 
  startY: number; 
  speed: number;  
  scale: number;
  gradientClass: string;
}

export interface LogEntry {
  id: string;
  text: string;
  timestamp: number;
}
