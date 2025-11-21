import React from 'react';
import { FanSpeed, FanMode } from '../types';

interface FanVisualsProps {
  speed: FanSpeed;
  mode: FanMode;
  isOscillating: boolean;
  isMovementLocked: boolean;
}

const FanVisuals: React.FC<FanVisualsProps> = ({ speed, mode, isOscillating, isMovementLocked }) => {
  
  // Determine animation duration based on speed
  const getSpinClass = () => {
    switch (speed) {
      case FanSpeed.LOW: return 'animate-spin-slow';
      case FanSpeed.MEDIUM: return 'animate-spin-medium';
      case FanSpeed.HIGH: return 'animate-spin-fast';
      default: return ''; // No animation
    }
  };

  // Determine color based on mode
  const getBladeColor = () => {
    if (speed === FanSpeed.OFF) return 'text-gray-300';
    return mode === FanMode.COOL ? 'text-cyan-400' : 'text-red-400';
  };

  const getWindParticlesColor = () => {
    return mode === FanMode.COOL ? 'bg-cyan-200' : 'bg-red-200';
  };

  return (
    <div className="relative w-80 h-96 flex flex-col items-center justify-end">
      
      {/* Wind Particles Effect (Only when on) */}
      {speed !== FanSpeed.OFF && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0 opacity-60">
          {Array.from({ length: speed * 5 }).map((_, i) => (
             <div 
               key={i}
               className={`absolute rounded-full ${getWindParticlesColor()} w-1 h-4`}
               style={{
                 left: `${Math.random() * 100}%`,
                 top: `${Math.random() * 100}%`,
                 animation: `flyOut ${0.5 + Math.random()}s linear infinite`,
                 transform: `rotate(${Math.random() * 360}deg)`
               }}
             />
          ))}
          <style>{`
            @keyframes flyOut {
              0% { transform: translateY(0) scale(0.5); opacity: 0; }
              50% { opacity: 1; }
              100% { transform: translateY(-100px) scale(1.2); opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {/* Fan Head Wrapper (Handles Oscillation) */}
      <div 
        className={`relative z-10 origin-bottom transition-transform ${
          // Keep animation class active if locked, so it doesn't snap to center
          isOscillating && (speed !== FanSpeed.OFF || isMovementLocked) ? 'animate-oscillate' : ''
        }`}
        style={{
          // Pause animation if locked or fan is off (but preserve angle if locked)
          animationPlayState: isMovementLocked || speed === FanSpeed.OFF ? 'paused' : 'running' 
        }}
      >
        
        {/* Safety Cage (Rear) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full border-4 border-gray-300 bg-gray-50/50 shadow-inner"></div>

        {/* Blades */}
        <div className={`w-64 h-64 relative ${getBladeColor()} transition-colors duration-500`}>
          <svg 
            viewBox="0 0 100 100" 
            className={`w-full h-full drop-shadow-xl ${getSpinClass()}`} 
            style={{ transformOrigin: 'center center' }}
          >
            <circle cx="50" cy="50" r="8" fill="currentColor" className="text-gray-600" />
            {/* Blade 1 */}
            <path d="M50 50 C50 20 30 10 50 5 C70 10 50 20 50 50 Z" fill="currentColor" opacity="0.9" />
            {/* Blade 2 */}
            <path d="M50 50 C80 50 90 30 95 50 C90 70 80 50 50 50 Z" fill="currentColor" opacity="0.9" />
            {/* Blade 3 */}
            <path d="M50 50 C50 80 70 90 50 95 C30 90 50 80 50 50 Z" fill="currentColor" opacity="0.9" />
            {/* Blade 4 */}
            <path d="M50 50 C20 50 10 70 5 50 C10 30 20 50 50 50 Z" fill="currentColor" opacity="0.9" />
          </svg>
        </div>

        {/* Safety Cage (Front) - SVG for wire mesh look */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full border-4 border-gray-400 pointer-events-none opacity-30">
            <svg viewBox="0 0 100 100" className="w-full h-full p-1">
                 <circle cx="50" cy="50" r="48" fill="none" stroke="black" strokeWidth="0.5" />
                 <line x1="50" y1="0" x2="50" y2="100" stroke="black" strokeWidth="0.5" />
                 <line x1="0" y1="50" x2="100" y2="50" stroke="black" strokeWidth="0.5" />
                 <line x1="15" y1="15" x2="85" y2="85" stroke="black" strokeWidth="0.5" />
                 <line x1="85" y1="15" x2="15" y2="85" stroke="black" strokeWidth="0.5" />
            </svg>
        </div>

      </div>

      {/* Stand / Neck */}
      <div className="w-4 h-24 bg-gray-400 mt-[-20px] z-0 rounded-b-lg shadow-lg"></div>
      
      {/* Base */}
      <div className="w-32 h-4 bg-gray-500 rounded-full shadow-xl z-0 relative">
         {/* Status Light on Base */}
         <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full transition-colors duration-300 ${speed !== FanSpeed.OFF ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)]' : 'bg-red-900'}`}></div>
      </div>
    </div>
  );
};

export default FanVisuals;