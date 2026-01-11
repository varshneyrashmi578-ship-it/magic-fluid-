
import React, { useState } from 'react';
import { GiftTheme } from './types';
import FluidCanvas from './components/FluidCanvas';
import { generateCustomTheme } from './services/geminiService';

const DEFAULT_THEMES: GiftTheme[] = [
  {
    id: 'birthday',
    name: 'Party Pop',
    primaryColor: '#ff0055',
    secondaryColor: '#ffcc00',
    glowColor: 'rgba(255, 0, 85, 0.4)',
    background: '#0a000e',
    giftCategory: 'Birthday',
    fluidSpeed: 1.0,
    viscosity: 0.98,
    particleSize: 22,
    gravity: 0.04,
    motionIntensity: 2.0,
    sparkleEnabled: true,
    description: 'Vibrant party boxes!'
  },
  {
    id: 'winter',
    name: 'Winter Blizzard',
    primaryColor: '#a5f3fc',
    secondaryColor: '#ffffff',
    glowColor: 'rgba(165, 243, 252, 0.5)',
    background: '#010414',
    giftCategory: 'Festive',
    fluidSpeed: 1.2,
    viscosity: 0.99,
    particleSize: 18,
    gravity: 0.02,
    motionIntensity: 2.2,
    sparkleEnabled: true,
    description: 'Snowy gifts in a breeze.'
  },
  {
    id: 'love',
    name: 'Love Flow',
    primaryColor: '#f43f5e',
    secondaryColor: '#ffffff',
    glowColor: 'rgba(244, 63, 94, 0.6)',
    background: '#140106',
    giftCategory: 'Love',
    fluidSpeed: 0.8,
    viscosity: 0.97,
    particleSize: 26,
    gravity: -0.01,
    motionIntensity: 1.5,
    sparkleEnabled: true,
    description: 'Floating romantic presents.'
  },
  {
    id: 'luxury',
    name: 'Royal Gold',
    primaryColor: '#fbbf24',
    secondaryColor: '#ffffff',
    glowColor: 'rgba(251, 191, 36, 0.4)',
    background: '#030303',
    giftCategory: 'Luxury',
    fluidSpeed: 0.6,
    viscosity: 0.95,
    particleSize: 30,
    gravity: 0.06,
    motionIntensity: 1.0,
    sparkleEnabled: true,
    description: 'Premium golden gifts.'
  }
];

const App: React.FC = () => {
  const [currentTheme, setCurrentTheme] = useState<GiftTheme>(DEFAULT_THEMES[0]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateTheme = async () => {
    if (!customPrompt.trim()) return;
    setIsLoading(true);
    try {
      const newTheme = await generateCustomTheme(customPrompt);
      const enhancedTheme: GiftTheme = {
        ...newTheme,
        glowColor: `${newTheme.primaryColor}80`,
        giftCategory: 'Classic',
        gravity: 0.04,
        motionIntensity: 2.0,
        sparkleEnabled: true
      };
      setCurrentTheme(enhancedTheme);
      setCustomPrompt('');
    } catch (error) {
      console.error("Error generating theme:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSetting = (key: keyof GiftTheme, value: any) => {
    setCurrentTheme(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="relative w-full h-screen overflow-hidden text-white transition-colors duration-1000" style={{ background: currentTheme.background }}>
      <FluidCanvas theme={currentTheme} />

      {/* Header UI */}
      <div className="absolute top-12 left-0 right-0 z-10 pointer-events-none text-center select-none">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/10 opacity-10">
          GIFTFLOW 4D
        </h1>
        <p className="text-white/10 text-[9px] mt-2 uppercase tracking-[1.2em] font-light">Swipe to feel the flow</p>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-12 left-0 right-0 z-20 flex flex-col items-center gap-6 px-6">
        {/* Theme Picker */}
        <div className="flex gap-4 bg-white/5 backdrop-blur-3xl p-3 rounded-3xl border border-white/5">
          {DEFAULT_THEMES.map(theme => (
            <button
              key={theme.id}
              onClick={() => setCurrentTheme(theme)}
              className={`w-9 h-9 rounded-xl transition-all border-2 ${
                currentTheme.id === theme.id 
                  ? 'border-white scale-110' 
                  : 'border-transparent opacity-30 hover:opacity-100'
              }`}
              style={{ backgroundColor: theme.primaryColor }}
            />
          ))}
        </div>

        {/* Primary Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setIsSettingsOpen(!isSettingsOpen); setIsMenuOpen(false); }}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all border border-white/10 bg-white/5 backdrop-blur-xl ${isSettingsOpen ? 'bg-white text-black' : 'text-white'}`}
          >
            <SettingsIcon />
          </button>
          <button
            onClick={() => { setIsMenuOpen(!isMenuOpen); setIsSettingsOpen(false); }}
            className={`px-10 h-14 rounded-2xl text-xs font-black transition-all border border-white/10 bg-white/5 backdrop-blur-xl tracking-widest ${isMenuOpen ? 'bg-gradient-to-tr from-pink-500 to-indigo-600 text-white border-transparent' : 'text-white hover:bg-white/10'}`}
          >
            AI DESIGNER
          </button>
        </div>

        {/* AI Panel */}
        {isMenuOpen && (
          <div className="w-full max-w-sm bg-black/90 backdrop-blur-3xl p-8 rounded-[2.5rem] border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-5 duration-300">
            <h2 className="text-xl font-bold mb-1">Gift Alchemist</h2>
            <p className="text-white/40 text-[9px] mb-6 font-bold uppercase tracking-widest">Describe your magical theme</p>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Neon space gifts..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-1 focus:ring-white/30 transition-all placeholder:text-white/10"
              />
              <button
                onClick={handleGenerateTheme}
                disabled={isLoading}
                className="w-full bg-white text-black py-4 rounded-2xl font-black text-xs tracking-[0.2em] disabled:opacity-50 hover:bg-white/90 active:scale-95 transition-all"
              >
                {isLoading ? 'ENCHANTING...' : 'CREATE REALM'}
              </button>
            </div>
          </div>
        )}

        {/* Physics Panel */}
        {isSettingsOpen && (
          <div className="w-full max-w-sm bg-black/90 backdrop-blur-3xl p-8 rounded-[2.5rem] border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-5 duration-300 flex flex-col gap-6">
            <h2 className="text-xl font-bold">Flow Physics</h2>
            
            <div className="space-y-6">
              <Slider label="Fluidity" min={0.5} max={3.0} step={0.1} value={currentTheme.fluidSpeed} onChange={(v) => updateSetting('fluidSpeed', v)} />
              <Slider label="Gravity" min={-0.1} max={0.2} step={0.01} value={currentTheme.gravity} onChange={(v) => updateSetting('gravity', v)} />
              <Slider label="Touch Force" min={1.0} max={6.0} step={0.1} value={currentTheme.motionIntensity} onChange={(v) => updateSetting('motionIntensity', v)} />
            </div>
          </div>
        )}
      </div>

      {/* Ambiance */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] border-[1px] border-white/10 rounded-full animate-pulse" />
      </div>
    </div>
  );
};

const Slider = ({ label, min, max, step, value, onChange }: any) => (
  <div className="space-y-3">
    <div className="flex justify-between items-center px-1">
      <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{label}</span>
      <span className="text-[10px] font-mono text-white/60 bg-white/5 px-2 py-1 rounded-lg">{value.toFixed(2)}</span>
    </div>
    <div className="relative flex items-center group">
        <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-white"
        />
    </div>
  </div>
);

const SettingsIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

export default App;
