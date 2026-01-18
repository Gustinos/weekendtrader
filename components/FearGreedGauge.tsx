import React from 'react';
import { FearAndGreed } from '../types';

interface FearGreedGaugeProps {
  data: FearAndGreed;
}

const FearGreedGauge: React.FC<FearGreedGaugeProps> = ({ data }) => {
  const { value, label } = data;
  
  // Calculate color based on value
  let colorClass = 'text-gray-500';
  let barColor = 'bg-gray-400';
  
  if (value < 25) { colorClass = 'text-red-600'; barColor = 'bg-red-600'; } // Extreme Fear
  else if (value < 45) { colorClass = 'text-orange-500'; barColor = 'bg-orange-500'; } // Fear
  else if (value < 55) { colorClass = 'text-gray-400'; barColor = 'bg-gray-400'; } // Neutral
  else if (value < 75) { colorClass = 'text-green-500'; barColor = 'bg-green-500'; } // Greed
  else { colorClass = 'text-emerald-600'; barColor = 'bg-emerald-600'; } // Extreme Greed

  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 flex flex-col items-center justify-center min-w-[140px]">
      <span className="text-xs uppercase tracking-wider opacity-80 mb-2">Fear & Greed</span>
      
      <div className="relative h-16 w-32 flex items-end justify-center overflow-hidden mb-1">
         {/* Gauge Background */}
         <div className="absolute top-0 left-0 h-full w-full rounded-t-full border-[12px] border-white/10"></div>
         
         {/* Gauge Fill (Simulated with rotation) */}
         <div 
            className={`absolute top-0 left-0 h-full w-full rounded-t-full border-[12px] border-transparent ${value > 50 ? 'border-r-white/90 border-t-white/90' : 'border-l-white/90 border-t-white/90'}`}
            style={{ 
                borderColor: 'transparent',
                borderTopColor: 'currentColor', 
                borderRightColor: value > 50 ? 'currentColor' : 'transparent',
                borderLeftColor: value <= 50 ? 'currentColor' : 'transparent',
                color: 'rgba(255,255,255,0.8)',
                transform: `rotate(${(value / 100) * 180 - 90}deg)`,
                transformOrigin: 'bottom center',
                transition: 'transform 1s ease-out'
            }}
         ></div>
         
         <div className="relative z-10 text-3xl font-black">{value}</div>
      </div>
      
      <div className={`text-sm font-bold uppercase ${colorClass} bg-white px-2 py-0.5 rounded shadow-sm mb-1`}>
        {label}
      </div>
      <span className="text-[10px] opacity-70 font-mono text-white/80">
        (Friday Close)
      </span>
    </div>
  );
};

export default FearGreedGauge;