export enum Sentiment {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  NEUTRAL = 'NEUTRAL',
  UNKNOWN = 'UNKNOWN'
}

export interface MarketIndex {
  name: string;
  value: string;
  change: string;
  percentChange: string;
  isPositive: boolean;
}

export interface FearAndGreed {
  value: number; // 0-100
  label: string; // e.g., "Extreme Fear"
  lastUpdated: string;
}

export interface NewsItem {
  title: string;
  source: string;
  summary: string;
  url: string;
}

export interface EarningsItem {
  company: string;
  ticker: string;
  day: string;
  estimate: string;
}

// Phase 1 Data
export interface MarketOverview {
  sentiment: Sentiment;
  predictionTitle: string;
  predictionReasoning: string;
  fearAndGreed: FearAndGreed;
  indices: MarketIndex[];
  lastUpdated: string;
}

// Phase 2 Data
export interface MarketDetails {
  news: NewsItem[];
  earnings: EarningsItem[];
}

// Combined for Cache/Legacy support
export interface MarketData extends MarketOverview, MarketDetails {}

export interface AppState {
  apiKey: string | null;
  isLoadingOverview: boolean;
  isLoadingDetails: boolean;
  overview: MarketOverview | null;
  details: MarketDetails | null;
  error: string | null;
}