import { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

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
`  (~~~)           (~~~)`,
`  {≈≈≈}           {≈≈≈}`
];

export function Ship() {
  const { shipPrimaryColor, shipSecondaryColor } = useSettings();
  const [frame, setFrame] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setFrame(f => (f + 1) % THRUSTER_FRAMES.length);
    }, 150);
    return () => clearInterval(interval);
  }, []);

  // Compute glow classes based on text color class
  const getGlowFromTextClass = (textClass: string) => {
    if (textClass === 'text-primary') return 'glow-primary';
    if (textClass === 'text-blue-500') return 'glow-blue';
    if (textClass === 'text-red-500') return 'glow-planet-2'; // Red glow
    if (textClass === 'text-green-500') return 'glow-planet-1'; // Green glow
    if (textClass === 'text-purple-500') return 'glow-planet-3'; // Purple glow
    return '';
  };

  const primaryGlow = getGlowFromTextClass(shipPrimaryColor);
  const secondaryGlow = getGlowFromTextClass(shipSecondaryColor);

  return (
    <div className="flex flex-col items-center">
      <pre className={`${shipPrimaryColor} ${primaryGlow} font-bold text-left leading-none text-[8px] sm:text-[10px]`}>
        {SHIP_HULL}
      </pre>
      <pre className={`${shipSecondaryColor} ${secondaryGlow} font-bold text-left leading-none text-[8px] sm:text-[10px]`}>
        {THRUSTER_FRAMES[frame]}
      </pre>
    </div>
  );
}
