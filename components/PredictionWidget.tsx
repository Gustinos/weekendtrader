import React from 'react';
import { Sentiment, MarketOverview } from '../types';
import FearGreedGauge from './FearGreedGauge';

interface PredictionWidgetProps {
  data: MarketOverview;
}

const PredictionWidget: React.FC<PredictionWidgetProps> = ({ data }) => {
  const isBullish = data.sentiment === Sentiment.BULLISH;
  const isBearish = data.sentiment === Sentiment.BEARISH;
  
  let bgGradient = "from-gray-600 to-slate-700";
  let shadowColor = "shadow-gray-200";

  if (isBullish) {
    bgGradient = "from-emerald-500 to-teal-700";
    shadowColor = "shadow-emerald-200 dark:shadow-emerald-900/20";
  } else if (isBearish) {
    bgGradient = "from-rose-500 to-red-700";
    shadowColor = "shadow-rose-200 dark:shadow-rose-900/20";
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${bgGradient} p-6 md:p-10 text-white shadow-xl ${shadowColor} mb-8 transition-all duration-500`}>
      
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Main Forecast */}
        <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-3 opacity-90">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse"></span>
                <h2 className="text-xs font-bold uppercase tracking-widest">
                Monday Opening Forecast
                </h2>
            </div>
            
            <h1 className="mb-4 text-4xl font-extrabold md:text-6xl drop-shadow-md leading-tight">
            {data.predictionTitle}
            </h1>
            <p className="text-lg font-medium leading-relaxed opacity-95 text-white/90 max-w-xl">
            "{data.predictionReasoning}"
            </p>
            
            <div className="mt-4 text-xs opacity-60 font-mono">
                Last Updated: {data.lastUpdated}
            </div>
        </div>

        {/* Fear & Greed Widget */}
        {data.fearAndGreed && (
            <div className="flex-shrink-0">
                <FearGreedGauge data={data.fearAndGreed} />
            </div>
        )}

      </div>
      
      {/* Decorative Background Patterns */}
      <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/10 blur-3xl mix-blend-overlay" />
      <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-black/10 blur-3xl mix-blend-overlay" />
    </div>
  );
};

export default PredictionWidget;