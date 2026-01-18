import React from 'react';
import { NewsItem } from '../types';
import AdPlaceholder from './AdPlaceholder';

interface NewsFeedProps {
  news: NewsItem[];
}

const NewsFeed: React.FC<NewsFeedProps> = ({ news = [] }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 mb-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
            </svg>
        </span>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Weekend Headlines</h2>
      </div>

      <div className="grid gap-4">
        {news.map((item, idx) => (
          <React.Fragment key={idx}>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block rounded-xl bg-white dark:bg-slate-800 p-5 shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-md">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-blue-600 dark:text-blue-400">{item.source}</span>
                <span className="text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">
                    ↗
                </span>
              </div>
              <h3 className="mb-2 text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400">
                {item.title}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                {item.summary}
              </p>
            </a>
            {/* Insert an Ad after the second news item */}
            {idx === 1 && <AdPlaceholder format="banner" className="my-2" />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default NewsFeed;