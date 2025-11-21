import React, { useState, useEffect } from 'react';
import FanVisuals from './components/FanVisuals';
import ControlPanel from './components/ControlPanel';
import { FanSpeed, FanMode } from './types';

/**
 * 製作步驟 (Production Steps):
 * 1. Initialization: Setup React project with TypeScript and Tailwind CSS.
 * 2. Type Definitions: Define Enums for `FanSpeed` (0-3) and `FanMode` (Cool/Warm).
 * 3. Component Architecture:
 *    - `FanVisuals`: SVG implementation with CSS animations for rotation and color transitions.
 *    - `ControlPanel`: Interactive buttons for manual state management.
 *    - `GeminiService`: Integration with Google GenAI SDK to interpret natural language.
 * 4. State Management: `useState` in `App.tsx` to hold speed, mode, oscillation, and current temp.
 * 5. Styling: Apply glassmorphism effects and responsive layout using Tailwind.
 * 6. AI Integration: Connect the input field to the Gemini Flash model for "Smart Mode".
 */

const App: React.FC = () => {
  const [speed, setSpeed] = useState<FanSpeed>(FanSpeed.OFF);
  const [mode, setMode] = useState<FanMode>(FanMode.COOL);
  const [isOscillating, setIsOscillating] = useState<boolean>(false);
  const [temperature, setTemperature] = useState<number>(24); // Simulated ambient temp
  const [notification, setNotification] = useState<string | null>(null);
  const [isMovementLocked, setIsMovementLocked] = useState<boolean>(false);

  // Simulate temperature change based on fan status
  useEffect(() => {
    const interval = setInterval(() => {
      setTemperature(prev => {
        if (speed === FanSpeed.OFF) return prev < 26 ? prev + 0.1 : prev; // Warmed up by ambient
        if (mode === FanMode.COOL) return prev > 18 ? prev - 0.1 : prev; // Cooling down
        if (mode === FanMode.WARM) return prev < 30 ? prev + 0.1 : prev; // Heating up
        return prev;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [speed, mode]);

  // Clear notification after 4 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleAIUpdate = (newSpeed: FanSpeed, newMode: FanMode, newOscillate: boolean, reason: string) => {
    setSpeed(newSpeed);
    setMode(newMode);
    
    // Only update oscillation if not locked
    if (!isMovementLocked) {
      setIsOscillating(newOscillate);
    } else if (isOscillating !== newOscillate) {
      reason += " (Movement Locked)";
    }

    setNotification(`🤖 AI: ${reason}`);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center p-4 md:p-12 bg-gradient-to-br from-gray-100 to-gray-300 gap-12 relative overflow-hidden">
      
      {/* Background Decoration */}
      <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-purple-300/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-300/30 rounded-full blur-3xl"></div>

      {/* Left Side: Visuals */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-white/40 backdrop-blur-md p-12 rounded-[3rem] shadow-2xl border border-white/50 relative">
            {/* Ambient Info */}
            <div className="absolute top-6 right-6 text-gray-500 font-mono text-sm">
                Room: <span className="text-gray-800 font-bold text-lg">{temperature.toFixed(1)}°C</span>
            </div>
            <FanVisuals 
              speed={speed} 
              mode={mode} 
              isOscillating={isOscillating} 
              isMovementLocked={isMovementLocked}
            />
        </div>
      </div>

      {/* Right Side: Controls */}
      <div className="flex-1 flex flex-col items-center w-full max-w-md z-10">
        <ControlPanel 
          speed={speed}
          mode={mode}
          isOscillating={isOscillating}
          currentTemp={temperature}
          isMovementLocked={isMovementLocked}
          onSpeedChange={setSpeed}
          onModeChange={setMode}
          onOscillateToggle={() => !isMovementLocked && setIsOscillating(!isOscillating)}
          onToggleMovementLock={() => setIsMovementLocked(!isMovementLocked)}
          onAIUpdate={handleAIUpdate}
        />

        {/* AI Notification Toast */}
        {notification && (
            <div className="mt-4 bg-gray-900/90 text-white px-6 py-3 rounded-xl shadow-xl backdrop-blur animate-bounce text-sm max-w-md text-center">
                {notification}
            </div>
        )}
      </div>
    </div>
  );
};

export default App;