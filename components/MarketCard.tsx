import React from 'react';
import { MarketIndex } from '../types';

interface MarketCardProps {
  index: MarketIndex;
}

const MarketCard: React.FC<MarketCardProps> = ({ index }) => {
  return (
    <div className="flex flex-col rounded-xl bg-white dark:bg-slate-800 p-5 shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-bold text-slate-700 dark:text-slate-300">{index.name}</h3>
        <span className={`rounded-md px-2 py-1 text-xs font-bold ${index.isPositive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
          {index.percentChange}
        </span>
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-2xl font-bold text-slate-900 dark:text-white">{index.value}</span>
      </div>
      <div className={`text-sm font-medium ${index.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
        {index.isPositive ? '▲' : '▼'} {index.change}
      </div>
    </div>
  );
};

export default MarketCard;