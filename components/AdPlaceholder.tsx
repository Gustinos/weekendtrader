import React from 'react';

interface AdPlaceholderProps {
  format?: 'banner' | 'square' | 'vertical';
  className?: string;
}

const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ format = 'banner', className = '' }) => {
  let dimensions = 'h-24 w-full'; // default banner
  if (format === 'square') dimensions = 'h-64 w-full aspect-square';
  if (format === 'vertical') dimensions = 'h-[600px] w-full';

  return (
    <div className={`bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg flex flex-col items-center justify-center p-4 text-gray-400 dark:text-slate-500 ${dimensions} ${className}`}>
      <span className="text-xs font-semibold tracking-widest uppercase mb-1">Advertisement</span>
      <span className="text-sm">Google Ads Placeholder</span>
    </div>
  );
};

export default AdPlaceholder;