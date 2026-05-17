import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, RotateCw, ChevronUp, ChevronDown, CheckCircle2, HelpCircle, X, Info } from 'lucide-react';

// --- Types & Constants ---

enum ColorPart {
  EMPTY = 'empty',
  RED = 'red',
  BLUE = 'blue',
  YELLOW = 'yellow',
}

interface MixingResult {
  hex: string;
  name: string;
  type: 'Primary' | 'Secondary' | 'Tertiary' | 'Neutral' | 'Intensity'| 'Complex' | 'Indeterminate';
  components: string;
}

const COLOR_MAP: Record<ColorPart, string> = {
  [ColorPart.EMPTY]: '#333333', // Dark metallic
  [ColorPart.RED]: '#ef4444', 
  [ColorPart.BLUE]: '#3b82f6',
  [ColorPart.YELLOW]: '#facc15',
};

// Improved RYB-style Mixing Logic
function mixColors(counts: Record<ColorPart, number>): MixingResult {
  const { red: r, blue: b, yellow: y } = counts;
  const total = r + b + y;

  const parts: string[] = [];
  if (r > 0) parts.push(`${r}R`);
  if (b > 0) parts.push(`${b}B`);
  if (y > 0) parts.push(`${y}Y`);
  const components = parts.join(' + ') || 'Empty';

  if (total === 0) return { hex: '#f4f4f5', name: 'Neutral', type: 'Neutral', components };

  // Primaries
  if (total === 1) {
    if (r === 1) return { hex: '#ef4444', name: 'Red', type: 'Primary', components };
    if (b === 1) return { hex: '#3b82f6', name: 'Blue', type: 'Primary', components };
    if (y === 1) return { hex: '#facc15', name: 'Yellow', type: 'Primary', components };
  }

  // Secondaries
  if (r === 1 && y === 1 && b === 0) return { hex: '#fb923c', name: 'Orange', type: 'Secondary', components };
  if (y === 1 && b === 1 && r === 0) return { hex: '#4ade80', name: 'Green', type: 'Secondary', components };
  if (b === 1 && r === 1 && y === 0) return { hex: '#a855f7', name: 'Violet', type: 'Secondary', components };

  // Tertiaries (2:1 mixes)
  if (r === 2 && y === 1 && b === 0) return { hex: '#f97316', name: 'Red-Orange', type: 'Tertiary', components };
  if (r === 1 && y === 2 && b === 0) return { hex: '#fbbf24', name: 'Yellow-Orange', type: 'Tertiary', components };
  if (y === 2 && b === 1 && r === 0) return { hex: '#bef264', name: 'Yellow-Green', type: 'Tertiary', components };
  if (y === 1 && b === 2 && r === 0) return { hex: '#2dd4bf', name: 'Blue-Green', type: 'Tertiary', components };
  if (b === 2 && r === 1 && y === 0) return { hex: '#6366f1', name: 'Blue-Violet', type: 'Tertiary', components };
  if (b === 1 && r === 2 && y === 0) return { hex: '#db2777', name: 'Red-Violet', type: 'Tertiary', components };

  // Complex
  if (r === 1 && b === 1 && y === 1) return { hex: '#52525b', name: 'Steel', type: 'Complex', components };

  return { hex: '#27272a', name: 'Indeterminate', type: 'Indeterminate', components };
}

interface Level {
  target: { hex: string; name: string };
}

const LEVELS: Level[] = [
  { target: { hex: '#ef4444', name: 'Red' } },
  { target: { hex: '#f97316', name: 'Red-Orange' } },
  { target: { hex: '#fb923c', name: 'Orange' } },
  { target: { hex: '#fbbf24', name: 'Yellow-Orange' } },
  { target: { hex: '#facc15', name: 'Yellow' } },
  { target: { hex: '#bef264', name: 'Yellow-Green' } },
  { target: { hex: '#4ade80', name: 'Green' } },
  { target: { hex: '#2dd4bf', name: 'Blue-Green' } },
  { target: { hex: '#3b82f6', name: 'Blue' } },
  { target: { hex: '#6366f1', name: 'Blue-Violet' } },
  { target: { hex: '#a855f7', name: 'Violet' } },
  { target: { hex: '#db2777', name: 'Red-Violet' } },
  { target: { hex: '#52525b', name: 'Steel' } },
];

function calculateCounts(parts: ColorPart[]): { red: number; blue: number; yellow: number; empty: number } {
  const counts = { [ColorPart.EMPTY]: 0, [ColorPart.RED]: 0, [ColorPart.BLUE]: 0, [ColorPart.YELLOW]: 0 };
  parts.forEach(p => counts[p]++);
  return { red: counts[ColorPart.RED], blue: counts[ColorPart.BLUE], yellow: counts[ColorPart.YELLOW], empty: counts[ColorPart.EMPTY] };
}

const WHEEL_OPTIONS = [ColorPart.EMPTY, ColorPart.RED, ColorPart.BLUE, ColorPart.YELLOW];

// --- Components ---

const LockWheel = ({ 
  value, 
  onChange, 
  index,
  disabled
}: { 
  value: ColorPart, 
  onChange: (val: ColorPart) => void,
  index: number,
  disabled?: boolean,
  key?: React.Key
}) => {
  const currentIndex = WHEEL_OPTIONS.indexOf(value);

  const rotate = (dir: number) => {
    if (disabled) return;
    let next = (currentIndex + dir) % WHEEL_OPTIONS.length;
    if (next < 0) next = WHEEL_OPTIONS.length - 1;
    onChange(WHEEL_OPTIONS[next]);
  };

  return (
    <div className="flex flex-col items-center gap-2 bg-zinc-800 p-2.5 rounded-2xl border-2 border-zinc-700 shadow-md relative group">
      <button 
        onClick={() => rotate(-1)}
        disabled={disabled}
        className="text-zinc-500 hover:text-white transition-colors disabled:opacity-30 active:scale-90"
      >
        <ChevronUp size={20} />
      </button>

      <div className="relative w-14 h-24 bg-zinc-950 rounded-xl border border-zinc-700 shadow-inner flex items-center justify-center overflow-hidden">
         <AnimatePresence mode="wait">
           <motion.div
             key={value}
             initial={{ y: 20, opacity: 0 }}
             animate={{ y: 0, opacity: 1 }}
             exit={{ y: -20, opacity: 0 }}
             className="w-8 h-8 rounded-full shadow-lg border border-white/20"
             style={{ backgroundColor: COLOR_MAP[value] }}
           />
         </AnimatePresence>
         <div className="absolute bottom-1 text-[7px] font-mono text-zinc-600 uppercase tracking-widest hidden group-hover:block">
           {value}
         </div>
      </div>

      <button 
        onClick={() => rotate(1)}
        disabled={disabled}
        className="text-zinc-500 hover:text-white transition-colors disabled:opacity-30 active:scale-90"
      >
        <ChevronDown size={20} />
      </button>
    </div>
  );
};

export default function App() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [wheels, setWheels] = useState<ColorPart[]>([ColorPart.EMPTY, ColorPart.EMPTY, ColorPart.EMPTY]);
  const [isSolved, setIsSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const currentLevel = LEVELS[levelIndex % LEVELS.length];
  
  const upcomingLevels = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => LEVELS[(levelIndex + i + 1) % LEVELS.length]);
  }, [levelIndex]);

  const currentMix = useMemo(() => {
    const counts = calculateCounts(wheels);
    return mixColors(counts as any);
  }, [wheels]);

  const playFeedback = (type: 'success' | 'tap' = 'success') => {
    try {
      const AudioCtx = (window.AudioContext || (window as any).webkitAudioContext);
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sine';
        if (type === 'success') {
          oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
          oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1); 
          gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        } else {
          oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
          gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        }

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + (type === 'success' ? 0.4 : 0.1));
      }
    } catch (e) {
      // Ignore audio errors
    }

    if (navigator.vibrate) {
      navigator.vibrate(type === 'success' ? [40, 20, 40] : 8);
    }
  };

  const handleNextLevel = () => {
    setIsSolved(false);
    setLevelIndex(prev => prev + 1);
    setWheels([ColorPart.EMPTY, ColorPart.EMPTY, ColorPart.EMPTY]);
  };

  useEffect(() => {
    if (currentMix.hex === currentLevel.target.hex) {
      setIsSolved(true);
      playFeedback('success');
      const timer = setTimeout(() => handleNextLevel(), 1800);
      return () => clearTimeout(timer);
    } else {
      setIsSolved(false);
    }
  }, [currentMix, currentLevel]);

  const updateWheel = (idx: number, val: ColorPart) => {
    if (isSolved) return;
    const newWheels = [...wheels];
    newWheels[idx] = val;
    setWheels(newWheels);
    playFeedback('tap');
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-orange-500/30 flex flex-col items-center pt-8 pb-12 transition-all duration-500">
      
      {/* Hint Button */}
      <button 
        onClick={() => setShowHint(true)}
        className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-zinc-600 active:scale-90 transition-all z-40"
      >
        <HelpCircle size={24} />
      </button>

      {/* Header Area */}
      <div className="w-full max-w-sm mb-6 flex flex-col items-center text-center px-6">
        <p className="text-[0.75rem] font-medium text-[#71717a] uppercase tracking-[0.1em] mb-1">
          Spectral Calibration
        </p>
        <h1 className="text-[1.5rem] font-800 text-[#18181b] tracking-tight leading-none italic mb-4">
          CHROMALOCK
        </h1>
      </div>

      {/* Target Progression Strip */}
      <div className="w-full max-w-sm px-6 mb-10">
          <div className="flex items-center justify-center gap-4 bg-zinc-50 border border-zinc-100 p-4 rounded-[2rem] shadow-sm">
              {/* Active Target */}
              <div className="flex flex-col items-center gap-2">
                  <div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest leading-none">Target</div>
                  <motion.div 
                    initial={false}
                    animate={{ 
                        scale: isSolved ? [1, 1.1, 1] : 1,
                        rotate: isSolved ? [0, 5, -5, 0] : 0
                    }}
                    className="w-16 h-16 rounded-[1.2rem] border-4 border-white shadow-md transition-colors duration-500 flex items-center justify-center relative"
                    style={{ backgroundColor: currentLevel.target.hex }}
                  >
                     <AnimatePresence>
                        {isSolved && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="absolute bg-emerald-500 text-white rounded-full p-1 border-2 border-white shadow-sm"
                            >
                                <CheckCircle2 size={16} />
                            </motion.div>
                        )}
                     </AnimatePresence>
                  </motion.div>
                  <span className="text-[10px] font-black text-zinc-800 uppercase italic text-center leading-tight w-full px-1">{currentLevel.target.name}</span>
              </div>

              <div className="w-px h-12 bg-zinc-200" />

              {/* Upcoming Queue */}
              <div className="flex items-center gap-2.5 overflow-hidden">
                {upcomingLevels.map((lvl, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 opacity-40 scale-75 shrink-0">
                        <div 
                        className="w-10 h-10 rounded-xl border-2 border-white shadow-sm"
                        style={{ backgroundColor: lvl.target.hex }}
                        />
                    </div>
                ))}
              </div>
          </div>
      </div>

      {/* Interaction Area */}
      <div className="relative w-full max-w-xs px-4 flex flex-col items-center">
        {/* Lock Body */}
        <div className={`w-full bg-gradient-to-b from-zinc-100 to-zinc-200 p-5 rounded-[2.5rem] border-2 border-zinc-300 shadow-xl flex flex-col items-center gap-6 relative transition-all duration-500 ${isSolved ? 'border-emerald-500 bg-emerald-50 shadow-emerald-200' : ''}`}>
          
          {/* Result visual */}
          <div className="flex flex-col items-center justify-center p-2 gap-2">
             <motion.div 
               animate={isSolved ? { scale: [1, 1.2, 1] } : {}}
               className="w-12 h-12 rounded-full shadow-lg border-4 border-white"
               style={{ backgroundColor: currentMix.hex }}
             />
             <div className="text-center">
                <span className="block text-[11px] font-black text-zinc-800 uppercase tracking-tight leading-none mb-1">{currentMix.name}</span>
                <div className="flex items-center justify-center gap-2">
                   <span className="text-[7px] font-mono text-zinc-500 uppercase tracking-[0.2em]">{currentMix.type}</span>
                   <span className="text-[7px] font-bold text-zinc-400 bg-zinc-100 px-1 rounded italic">{currentMix.components}</span>
                </div>
             </div>
          </div>

          {/* The Wheels */}
          <div className="flex gap-2.5">
            {wheels.map((val, i) => (
              <LockWheel 
                key={i} 
                index={i}
                value={val} 
                disabled={isSolved}
                onChange={(newVal) => updateWheel(i, newVal)} 
              />
            ))}
          </div>

          {/* Status Progress */}
          <div className="w-full h-1 bg-zinc-300 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: isSolved ? '100%' : '0%' }}
              transition={{ duration: 1.8, ease: "linear" }}
            />
          </div>
        </div>
      </div>

      {/* Hint Modal overlay */}
      <AnimatePresence>
        {showHint && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setShowHint(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden p-8 relative flex flex-col items-center shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowHint(false)}
                className="absolute top-5 right-5 text-zinc-300 hover:text-zinc-500"
              >
                <X size={24} />
              </button>
              
              <div className="flex items-center gap-2 mb-6">
                  <Info size={16} className="text-zinc-400" />
                  <h2 className="text-lg font-black text-zinc-900 uppercase tracking-tight">Spectral Wheel</h2>
              </div>
              
              <div className="w-full aspect-square bg-zinc-50 rounded-3xl p-6 mb-8 border border-zinc-100 relative shadow-inner overflow-hidden flex items-center justify-center">
                 <motion.svg 
                    viewBox="0 0 100 100" 
                    className="w-full h-full"
                    animate={{ rotate: [345, 375, 345] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                 >
                    {[
                      { color: '#ef4444', label: 'R' },
                      { color: '#f97316', label: 'RO' },
                      { color: '#fb923c', label: 'O' },
                      { color: '#fbbf24', label: 'YO' },
                      { color: '#facc15', label: 'Y' },
                      { color: '#bef264', label: 'YG' },
                      { color: '#4ade80', label: 'G' },
                      { color: '#2dd4bf', label: 'BG' },
                      { color: '#3b82f6', label: 'B' },
                      { color: '#6366f1', label: 'BV' },
                      { color: '#a855f7', label: 'V' },
                      { color: '#db2777', label: 'RV' },
                    ].map((item, i) => {
                      const angle = 30;
                      const startAngle = i * angle;
                      const endAngle = (i + 1) * angle;
                      const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
                      const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
                      const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
                      const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);

                      return (
                        <g key={i}>
                          <path 
                            d={`M 50 50 L ${x1} ${y1} A 40 40 0 0 1 ${x2} ${y2} Z`}
                            fill={item.color}
                            stroke="white"
                            strokeWidth="0.5"
                          />
                          <text 
                            x={50 + 32 * Math.cos(((startAngle + 15) * Math.PI) / 180)}
                            y={50 + 32 * Math.sin(((startAngle + 15) * Math.PI) / 180)}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="white"
                            fontSize="3"
                            fontWeight="bold"
                            style={{ filter: 'drop-shadow(0px 1px 1px rgba(0,0,0,0.5))' }}
                            className="pointer-events-none select-none"
                          >
                            {item.label}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx="50" cy="50" r="15" fill="white" stroke="#f4f4f5" strokeWidth="1" />
                    <text x="50" y="50" textAnchor="middle" dominantBaseline="middle" fontSize="4" fontWeight="900" fill="#a1a1aa">RYB</text>
                 </motion.svg>
              </div>

              <div className="w-full space-y-4">
                 <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-500 border-b border-zinc-100 pb-2">
                    <span>Calibration Manual</span>
                    <span className="text-zinc-900 italic">R, Y, B</span>
                 </div>
                 <div className="grid grid-cols-2 gap-2">
                    <div className="text-[10px] font-medium text-zinc-600 bg-zinc-50 p-2 rounded-lg border border-zinc-100 italic">R + B = <span className="font-black text-purple-500">Violet</span></div>
                    <div className="text-[10px] font-medium text-zinc-600 bg-zinc-50 p-2 rounded-lg border border-zinc-100 italic">Y + B = <span className="font-black text-emerald-500">Green</span></div>
                    <div className="text-[10px] font-medium text-zinc-600 bg-zinc-50 p-2 rounded-lg border border-zinc-100 italic">R + Y = <span className="font-black text-orange-500">Orange</span></div>
                    <div className="text-[10px] font-medium text-zinc-600 bg-zinc-50 p-2 rounded-lg border border-zinc-100 italic">R + R + Y = <span className="font-black text-orange-600">Red Orange</span></div>
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
