import React, { useState } from 'react';
import { FanSpeed, FanMode } from '../types';
import { interpretFanCommand } from '../services/geminiService';

interface ControlPanelProps {
  speed: FanSpeed;
  mode: FanMode;
  isOscillating: boolean;
  currentTemp: number;
  isMovementLocked: boolean;
  onSpeedChange: (speed: FanSpeed) => void;
  onModeChange: (mode: FanMode) => void;
  onOscillateToggle: () => void;
  onToggleMovementLock: () => void;
  onAIUpdate: (speed: FanSpeed, mode: FanMode, oscillate: boolean, reason: string) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  speed,
  mode,
  isOscillating,
  currentTemp,
  isMovementLocked,
  onSpeedChange,
  onModeChange,
  onOscillateToggle,
  onToggleMovementLock,
  onAIUpdate
}) => {
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    setIsAiLoading(true);
    setAiError(null);
    try {
      const response = await interpretFanCommand(aiInput, currentTemp);
      if (response) {
        onAIUpdate(response.speed, response.mode, response.isOscillating, response.reasoning);
        setAiInput('');
      } else {
        setAiError("Couldn't understand request.");
      }
    } catch (err) {
      setAiError("AI Service Error.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Control Panel</h2>

      {/* Speed Controls */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wider">Speed</label>
        <div className="grid grid-cols-4 gap-2 bg-gray-100 p-1 rounded-xl">
          {[FanSpeed.OFF, FanSpeed.LOW, FanSpeed.MEDIUM, FanSpeed.HIGH].map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className={`py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
                speed === s
                  ? 'bg-white text-blue-600 shadow-md scale-105'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {s === 0 ? 'OFF' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Mode & Oscillation */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wider">Mode</label>
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => onModeChange(FanMode.COOL)}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                mode === FanMode.COOL ? 'bg-cyan-100 text-cyan-600 shadow-sm' : 'text-gray-400'
              }`}
            >
              Cool
            </button>
            <button
              onClick={() => onModeChange(FanMode.WARM)}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                mode === FanMode.WARM ? 'bg-red-100 text-red-600 shadow-sm' : 'text-gray-400'
              }`}
            >
              Heat
            </button>
          </div>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wider">Movement</label>
            <div className="flex gap-2">
              <button
                onClick={onOscillateToggle}
                disabled={isMovementLocked}
                className={`flex-1 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                    isOscillating 
                    ? 'border-purple-500 bg-purple-50 text-purple-700' 
                    : 'border-gray-200 text-gray-400'
                } ${isMovementLocked ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-300'}`}
              >
                {isOscillating ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={onToggleMovementLock}
                className={`px-3 py-2 rounded-xl border-2 transition-all ${
                  isMovementLocked 
                    ? 'border-orange-400 bg-orange-50 text-orange-500' 
                    : 'border-gray-200 text-gray-400 hover:border-gray-300'
                }`}
                title={isMovementLocked ? "Unlock Movement" : "Lock Movement"}
              >
                 {isMovementLocked ? (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                     <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                   </svg>
                 ) : (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                     <path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 016 0z" />
                   </svg>
                 )}
              </button>
            </div>
        </div>
      </div>

      {/* AI Smart Control */}
      <div className="pt-6 border-t border-gray-100">
        <div className="flex items-center justify-between mb-2">
             <label className="block text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 uppercase tracking-wider">
               Smart AI Control
             </label>
             <span className="text-xs text-gray-400">Powered by Gemini</span>
        </div>
       
        <form onSubmit={handleAiSubmit} className="relative">
          <input
            type="text"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            placeholder="e.g., 'I'm freezing!', 'Too loud', 'Need a breeze'"
            className="w-full pl-4 pr-12 py-3 rounded-xl bg-gray-50 border border-gray-200 text-black focus:border-purple-500 focus:ring-2 focus:ring-purple-200 focus:outline-none transition-all"
            disabled={isAiLoading}
          />
          <button
            type="submit"
            disabled={isAiLoading || !aiInput}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-purple-600 rounded-lg text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isAiLoading ? (
               <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
            ) : (
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            )}
          </button>
        </form>
        {aiError && <p className="text-red-500 text-xs mt-2">{aiError}</p>}
      </div>
    </div>
  );
};

export default ControlPanel;