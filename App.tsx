import React, { useState, useEffect } from 'react';
import { MarketOverview, MarketDetails } from './types';
import { fetchMarketOverview, fetchMarketDetails } from './services/geminiService';
import PredictionWidget from './components/PredictionWidget';
import MarketCard from './components/MarketCard';
import NewsFeed from './components/NewsFeed';
import EarningsCalendar from './components/EarningsCalendar';
import AdPlaceholder from './components/AdPlaceholder';

const CACHE_KEY = 'weekendTrader_full_data';
const THEME_KEY = 'weekendTrader_theme';

const App: React.FC = () => {
  // Two-stage loading states
  const [loadingOverview, setLoadingOverview] = useState<boolean>(false);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);
  
  const [overview, setOverview] = useState<MarketOverview | null>(null);
  const [details, setDetails] = useState<MarketDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [darkMode]);

  // Initial Data Load
  useEffect(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    let hasCachedData = false;

    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.overview) {
            setOverview(parsed.overview);
            hasCachedData = true;
        }
        if (parsed.details) setDetails(parsed.details);
      } catch (e) {
        localStorage.removeItem(CACHE_KEY);
      }
    }

    startAnalysis();
  }, []);

  const saveToCache = (newOverview?: MarketOverview, newDetails?: MarketDetails) => {
    const currentCache = localStorage.getItem(CACHE_KEY);
    const parsed = currentCache ? JSON.parse(currentCache) : {};
    
    const updated = {
        overview: newOverview || parsed.overview || overview,
        details: newDetails || parsed.details || details
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
  };

  const startAnalysis = async () => {
    setError(null);
    setLoadingOverview(true);
    setLoadingDetails(true);

    // Stage 1: Fast Overview
    fetchMarketOverview()
      .then(ovData => {
        setOverview(ovData);
        saveToCache(ovData, undefined);
        setLoadingOverview(false);
      })
      .catch(err => {
        console.error("Overview failed", err);
        // Show the actual error message if available
        const msg = err instanceof Error ? err.message : "Unknown error occurred";
        setError(`Connection Error: ${msg}. Please check API Key or try again.`);
        setLoadingOverview(false);
        setLoadingDetails(false); 
      });

    // Stage 2: Details
    fetchMarketDetails()
      .then(detData => {
        setDetails(detData);
        saveToCache(undefined, detData);
        setLoadingDetails(false);
      })
      .catch(err => {
        console.error("Details failed", err);
        setLoadingDetails(false);
      });
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20 transition-colors duration-300">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">
                Weekend<span className="text-blue-600 dark:text-blue-500">Trader</span>
                <span className="text-green-600 dark:text-green-500">.io</span>
              </span>
            </div>
            <div className="flex items-center space-x-4">
               <button onClick={toggleTheme} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">
                  {darkMode ? '☀️' : '🌙'}
               </button>
              <button 
                  onClick={() => startAnalysis()} 
                  disabled={loadingOverview}
                  className="rounded-md bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
              >
                {loadingOverview ? 'Scanning...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Message */}
        {error && (
            <div className="mb-8 rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 flex flex-col md:flex-row justify-between items-center gap-4">
                <span className="text-sm font-mono break-all">{error}</span>
                <button onClick={() => startAnalysis()} className="px-4 py-2 bg-red-100 dark:bg-red-800 rounded text-sm font-bold whitespace-nowrap">Retry Now</button>
            </div>
        )}

        {/* LOADING OVERVIEW STATE */}
        {loadingOverview && !overview && (
            <div className="flex h-64 items-center justify-center animate-pulse">
                <div className="flex flex-col items-center">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
                    <p className="mt-4 text-lg font-bold text-slate-600 dark:text-slate-300">Predicting Monday Open...</p>
                    <p className="text-sm text-slate-400">Checking S&P Futures & Fear Index</p>
                </div>
            </div>
        )}

        {/* OVERVIEW CONTENT (Loads First) */}
        {overview && (
          <div className="animate-fade-in-up">
            <PredictionWidget data={overview} />

            <div className="mb-10">
                <div className="flex items-center space-x-2 mb-4">
                   <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Market Snapshot</h3>
                   <span className="rounded-full bg-green-100 dark:bg-green-900/30 px-2 py-0.5 text-xs font-semibold text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/50">
                       Live / Last 24h
                   </span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(overview.indices || []).map((index, i) => (
                    <MarketCard key={i} index={index} />
                ))}
                </div>
            </div>
          </div>
        )}

        {/* DETAILS CONTENT (Loads Second) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          
          <div className="lg:col-span-2">
             {loadingDetails && !details ? (
                 <div className="space-y-4">
                    <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
                    {[1,2,3].map(i => (
                        <div key={i} className="h-32 w-full bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse"></div>
                    ))}
                 </div>
             ) : (
                 <NewsFeed news={details?.news || []} />
             )}
          </div>

          <div className="space-y-8">
            {loadingDetails && !details ? (
                <div className="h-64 w-full bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
            ) : (
                <>
                <EarningsCalendar earnings={details?.earnings || []} />
                <div className="mt-8 flex justify-center"><AdPlaceholder format="square" /></div>
                </>
            )}
          </div>

        </div>

      </main>
    </div>
  );
};

export default App;