import React from 'react';
import { EarningsItem } from '../types';

interface EarningsCalendarProps {
  earnings: EarningsItem[];
}

const EarningsCalendar: React.FC<EarningsCalendarProps> = ({ earnings = [] }) => {
  return (
    <div className="rounded-2xl bg-slate-800 dark:bg-slate-900 p-6 text-white shadow-lg border border-transparent dark:border-slate-800">
      <div className="flex items-center space-x-2 mb-6">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-500/20 text-yellow-400">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
           </svg>
        </span>
        <h2 className="text-xl font-bold">Earnings Watch</h2>
      </div>

      {earnings.length === 0 ? (
        <p className="text-slate-400 italic">No major earnings this week.</p>
      ) : (
        <ul className="space-y-4">
          {earnings.map((earn, idx) => (
            <li key={idx} className="flex items-center justify-between border-b border-slate-700/50 pb-4 last:border-0 last:pb-0">
              <div>
                <div className="font-bold text-lg">{earn.ticker}</div>
                <div className="text-sm text-slate-400">{earn.company}</div>
              </div>
              <div className="text-right">
                <div className="font-medium text-yellow-400">{earn.day}</div>
                <div className="text-xs text-slate-500">{earn.estimate}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
      
      <div className="mt-6 pt-4 border-t border-slate-700/50">
          <button className="w-full rounded-lg bg-slate-700 py-2 text-sm font-medium hover:bg-slate-600 transition-colors text-white">
              View Full Calendar
          </button>
      </div>
    </div>
  );
};

export default EarningsCalendar;