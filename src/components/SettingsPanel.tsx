import { useState } from 'react';
import { Settings, X, Plus, Trash2, Edit2, Check } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import type { PlanetDef, PlanetType } from '../types';

export function SettingsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingPlanetId, setEditingPlanetId] = useState<string | null>(null);
  const { 
    planets, addPlanet, removePlanet, updatePlanet,
    shipPrimaryColor, setShipPrimaryColor,
    shipSecondaryColor, setShipSecondaryColor,
    starSpeedMultiplier, setStarSpeedMultiplier,
    addLog
  } = useSettings();

  const handleAddPlanet = () => {
    const types: PlanetType[] = ['earth', 'ringed', 'hologram'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const id = Math.random().toString(36).substr(2, 9);
    
    const newPlanet: PlanetDef = {
      id,
      name: `UNKNOWN_SYSTEM_${id.substring(0,4).toUpperCase()}`,
      colorClass: 'text-white',
      glowClass: 'glow-primary',
      hex: '#ffffff',
      radius: 8 + Math.floor(Math.random() * 8),
      type: randomType,
      prefix: '[?]',
      startX: (Math.random() - 0.5) * 80,
      startY: (Math.random() - 0.5) * 80,
      speed: 0.5 + Math.random(),
      scale: 0.8 + Math.random() * 0.5,
      gradientClass: 'bg-gradient-to-b from-gray-200 to-gray-600',
    };
    addPlanet(newPlanet);
    addLog(`[SYS_CFG] NEW SECTOR ENTITY REGISTERED: ${newPlanet.name}`);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="absolute top-4 right-4 z-50 p-2 text-primary hover:text-white transition-colors glow-primary focus:outline-none cursor-pointer"
      >
        <Settings size={24} className="animate-[spin_10s_linear_infinite]" />
      </button>

      {isOpen && (
        <div className="absolute inset-0 z-[60] bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#050505] border border-primary/50 w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6 flex flex-col font-mono text-primary shadow-[0_0_30px_rgba(0,255,255,0.1)]">
            
            <div className="flex justify-between items-center mb-6 border-b border-primary/30 pb-4">
              <h2 className="text-xl font-bold uppercase tracking-widest glow-primary">[ OS Config_Matrix ]</h2>
              <button onClick={() => setIsOpen(false)} className="hover:text-white transition-colors cursor-pointer">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-8">
              {/* Environment Settings */}
              <section>
                <h3 className="text-sm opacity-70 mb-3 border-l-2 border-primary pl-2 uppercase">Environment</h3>
                <div className="flex items-center space-x-4">
                  <label className="text-sm">Starfield Speed [ {starSpeedMultiplier.toFixed(1)}x ]</label>
                  <input 
                    type="range" 
                    min="0.1" max="5" step="0.1" 
                    value={starSpeedMultiplier}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setStarSpeedMultiplier(val);
                      addLog(`[SYS_CFG] WARP DRIVE MULTIPLIER ADJUSTED TO ${val}x`);
                    }}
                    className="flex-1 accent-primary"
                  />
                </div>
              </section>

              {/* Rocket Settings */}
              <section>
                <h3 className="text-sm opacity-70 mb-3 border-l-2 border-primary pl-2 uppercase">Rocket Cosmetics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-2">Hull Material</label>
                    <select 
                      value={shipPrimaryColor}
                      onChange={(e) => {
                        setShipPrimaryColor(e.target.value);
                        addLog(`[SYS_CFG] HULL ALLOY RECONFIGURED.`);
                      }}
                      className="bg-black border border-primary/30 text-primary w-full p-2 outline-none focus:border-primary"
                    >
                      <option value="text-primary">Neon Cyan</option>
                      <option value="text-white">Titanium White</option>
                      <option value="text-green-500">Toxic Green</option>
                      <option value="text-purple-500">Deep Purple</option>
                      <option value="text-red-500">Crimson Red</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-2">Thruster Core</label>
                    <select 
                      value={shipSecondaryColor}
                      onChange={(e) => {
                        setShipSecondaryColor(e.target.value);
                        addLog(`[SYS_CFG] THRUSTER PLASMA INJECTION ALTERED.`);
                      }}
                      className="bg-black border border-primary/30 text-primary w-full p-2 outline-none focus:border-primary"
                    >
                      <option value="text-blue-500">Plasma Blue</option>
                      <option value="text-red-500">Inferno Red</option>
                      <option value="text-yellow-500">Solar Yellow</option>
                      <option value="text-green-500">Bio Green</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Planet Manager */}
              <section>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm opacity-70 border-l-2 border-primary pl-2 uppercase">Sector Entities ({planets.length})</h3>
                  <button 
                    onClick={handleAddPlanet}
                    className="flex items-center space-x-1 text-xs bg-primary/10 hover:bg-primary/20 border border-primary/30 px-2 py-1 transition-colors cursor-pointer"
                  >
                    <Plus size={14} /> <span>Generate Entity</span>
                  </button>
                </div>
                
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                  {planets.map((planet) => {
                    const isEditing = editingPlanetId === planet.id;
                    return (
                      <div key={planet.id} className="flex flex-col bg-black/50 border border-primary/20 p-2 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 flex-1">
                            <div className={`w-3 h-3 rounded-full ${planet.gradientClass}`} />
                            {isEditing ? (
                              <input 
                                type="text"
                                value={planet.name}
                                onChange={(e) => updatePlanet(planet.id, { name: e.target.value })}
                                onBlur={(e) => {
                                  if (!e.target.value.trim()) {
                                    updatePlanet(planet.id, { name: `UNKNOWN_SYSTEM_${planet.id.substring(0,4).toUpperCase()}` });
                                  }
                                }}
                                className="bg-black border border-primary/50 text-primary px-2 py-1 text-xs w-full mr-2"
                                autoFocus
                              />
                            ) : (
                              <div className="flex-1">
                                <div className="text-xs font-bold">{planet.name}</div>
                                <div className="text-[10px] opacity-50">Type: {planet.type} | R: {planet.radius}</div>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            {isEditing ? (
                              <button 
                                onClick={() => {
                                  setEditingPlanetId(null);
                                  addLog(`[SYS_CFG] ENTITY IDENTIFIER UPDATED TO: ${planet.name}`);
                                }}
                                className="text-green-500 hover:text-green-400 p-1 cursor-pointer"
                              >
                                <Check size={16} />
                              </button>
                            ) : (
                              <button 
                                onClick={() => setEditingPlanetId(planet.id)}
                                className="text-blue-400 hover:text-blue-300 p-1 cursor-pointer"
                                title="Edit Name"
                              >
                                <Edit2 size={16} />
                              </button>
                            )}
                            <button 
                              onClick={() => {
                                removePlanet(planet.id);
                                addLog(`[SYS_CFG] ENTITY PURGED FROM SECTOR: ${planet.name}`);
                              }}
                              className="text-red-500 hover:text-red-400 p-1 cursor-pointer"
                              title="Delete Planet"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
