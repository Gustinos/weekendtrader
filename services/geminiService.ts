import { GoogleGenAI } from "@google/genai";
import { MarketOverview, MarketDetails, Sentiment } from "../types";

// Safe API Key retrieval for browser environments
const getApiKey = () => {
  // 1. Check if process.env exists (Node/Polyfill)
  // @ts-ignore
  if (typeof process !== 'undefined' && process.env?.API_KEY) {
    // @ts-ignore
    return process.env.API_KEY;
  }
  // 2. Fallback to the provided key directly
  return "AIzaSyDiXwF8Osm7BNsjThLSKcHu426dwOQWT3s";
};

const SYSTEM_INSTRUCTION = `
You are WeekendTrader, a friendly and simple financial analyst. 
Use simple language. Avoid jargon.
You strictly format your response as JSON. Do not include any conversational text, just the JSON object.
`;

const cleanJson = (text: string) => {
  // 1. Remove markdown code blocks
  let cleaned = text.replace(/```json/g, '').replace(/```/g, '');
  
  // 2. Find the JSON object boundaries (first '{' and last '}')
  const firstOpen = cleaned.indexOf('{');
  const lastClose = cleaned.lastIndexOf('}');
  
  if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
    return cleaned.substring(firstOpen, lastClose + 1);
  }
  
  return cleaned.trim();
};

// 1. FAST: Forecast, Indices, Fear & Greed
export const fetchMarketOverview = async (): Promise<MarketOverview> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const today = new Date().toDateString();
  
  const prompt = `
    Current Date: ${today}.
    
    Task: Analyze weekend sentiment for Monday's Market Open using ONLY currently active markets.
    
    You MUST use 'googleSearch' to find:
    1. **Global News**: Major economic/geopolitical news from Saturday/Sunday.
    2. **Active Weekend Markets**:
       - **Bitcoin (BTC)**: Real-time price and 24h change.
       - **Weekend Gold**: Search for "Weekend Gold price" or "Gold spot weekend".
       - **Weekend Silver**: Search for "Weekend Silver price".
       - **EUR/USD**: Search for weekend forex rates if available, or Friday close if weekend trading is thin, but prefer "Weekend EUR/USD" from sources like IG.
    3. **Fear & Greed**: Latest index value (Note: this is from Friday).

    **PREDICTION LOGIC**:
    - Do NOT base the Forecast on Fear & Greed.
    - Base the prediction on **Bitcoin trends** (risk proxy) and **Weekend News**.
    - If Bitcoin is up >1% and news is stable -> Sentiment: BULLISH. Title MUST be: "Markets likely to open GREEN".
    - If Bitcoin is down >1% or bad news -> Sentiment: BEARISH. Title MUST be: "Markets likely to open RED".
    - If mixed or flat -> Sentiment: NEUTRAL. Title MUST be: "Markets likely to open NEUTRAL".

    Output JSON ONLY:
    {
      "sentiment": "BULLISH" | "BEARISH" | "NEUTRAL",
      "predictionTitle": "Markets likely to open [GREEN/RED/NEUTRAL]",
      "predictionReasoning": "Explain based on Weekend News and Bitcoin/Gold moves.",
      "fearAndGreed": { "value": 75, "label": "Greed", "lastUpdated": "Friday Close" },
      "indices": [
        { "name": "Bitcoin (Live)", "value": "65000", "change": "+500", "percentChange": "+0.8%", "isPositive": true },
        { "name": "Gold (Weekend)", "value": "2000", "change": "+5", "percentChange": "+0.2%", "isPositive": true },
        { "name": "Silver (Weekend)", "value": "23.50", "change": "-0.10", "percentChange": "-0.4%", "isPositive": false },
        { "name": "EUR/USD", "value": "1.08", "change": "+0.002", "percentChange": "+0.1%", "isPositive": true }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION
      }
    });

    const jsonText = cleanJson(response.text || '{}');
    const rawData = JSON.parse(jsonText);
    
    // Normalize sentiment
    const sentimentUpper = (rawData.sentiment || "NEUTRAL").toUpperCase();
    let validatedSentiment = Sentiment.NEUTRAL;
    if (sentimentUpper === "BULLISH") validatedSentiment = Sentiment.BULLISH;
    if (sentimentUpper === "BEARISH") validatedSentiment = Sentiment.BEARISH;

    return {
        sentiment: validatedSentiment,
        predictionTitle: rawData.predictionTitle || "Markets likely to open NEUTRAL",
        predictionReasoning: rawData.predictionReasoning || "Data unavailable.",
        fearAndGreed: rawData.fearAndGreed || { value: 50, label: "Neutral", lastUpdated: "Friday Close" },
        indices: Array.isArray(rawData.indices) ? rawData.indices : [],
        lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  } catch (error) {
    console.error("Overview Fetch Error:", error);
    throw error;
  }
};

// 2. SLOW: News and Earnings
export const fetchMarketDetails = async (): Promise<MarketDetails> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const today = new Date().toDateString();

  const prompt = `
    Current Date: ${today}.
    Task: Deep dive market data.
    Use 'googleSearch' tool to find:
    1. 4 top financial news headlines (last 24h) impacting markets.
    2. 3 major companies reporting earnings next week (Mon-Fri). If none, find major economic events (CPI, Fed, etc).

    Output JSON ONLY:
    {
      "news": [
        { "title": "...", "source": "...", "summary": "...", "url": "..." }
      ],
      "earnings": [
        { "company": "...", "ticker": "...", "day": "...", "estimate": "..." }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION
      }
    });

    const jsonText = cleanJson(response.text || '{}');
    const rawData = JSON.parse(jsonText);

    return {
        news: Array.isArray(rawData.news) ? rawData.news : [],
        earnings: Array.isArray(rawData.earnings) ? rawData.earnings : [],
    };
  } catch (error) {
    console.error("Details Fetch Error:", error);
    throw error;
  }
};