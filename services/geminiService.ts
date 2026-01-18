import { GoogleGenAI, Type } from "@google/genai";
import { MarketOverview, MarketDetails, Sentiment } from "../types";

// Safe API Key retrieval for browser environments
const getApiKey = () => {
  // @ts-ignore
  if (typeof process !== 'undefined' && process.env?.API_KEY) {
    // @ts-ignore
    return process.env.API_KEY;
  }
  return "AIzaSyDiXwF8Osm7BNsjThLSKcHu426dwOQWT3s";
};

// --- SCHEMAS ---

const overviewSchema = {
  type: Type.OBJECT,
  properties: {
    sentiment: { type: Type.STRING, enum: ["BULLISH", "BEARISH", "NEUTRAL"] },
    predictionTitle: { type: Type.STRING },
    predictionReasoning: { type: Type.STRING },
    fearAndGreed: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.NUMBER },
        label: { type: Type.STRING },
        lastUpdated: { type: Type.STRING }
      }
    },
    indices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          value: { type: Type.STRING },
          change: { type: Type.STRING },
          percentChange: { type: Type.STRING },
          isPositive: { type: Type.BOOLEAN }
        }
      }
    }
  }
};

const detailsSchema = {
  type: Type.OBJECT,
  properties: {
    news: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          source: { type: Type.STRING },
          summary: { type: Type.STRING },
          url: { type: Type.STRING }
        }
      }
    },
    earnings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          company: { type: Type.STRING },
          ticker: { type: Type.STRING },
          day: { type: Type.STRING },
          estimate: { type: Type.STRING }
        }
      }
    }
  }
};

// --- FETCHERS ---

// Helper to try with tools, then fallback without tools
async function generateWithFallback(model: string, prompt: string, schema: any, withTools: boolean = true) {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const config: any = {
    responseMimeType: "application/json",
    responseSchema: schema,
    systemInstruction: "You are a financial analyst. Return JSON only.",
  };

  if (withTools) {
    config.tools = [{ googleSearch: {} }];
  }

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: config
    });
    
    if (response.text) {
        return JSON.parse(response.text);
    }
    throw new Error("Empty response text");

  } catch (error: any) {
    console.warn(`Attempt with tools=${withTools} failed:`, error);
    
    // If the first attempt (with tools) failed, try again without tools
    if (withTools) {
        console.log("Retrying without tools...");
        return generateWithFallback(model, prompt, schema, false);
    }
    throw error;
  }
}

export const fetchMarketOverview = async (): Promise<MarketOverview> => {
  const today = new Date().toDateString();
  const prompt = `
    Date: ${today}.
    Analyze sentiment for Monday Open.
    
    1. Check Bitcoin (BTC) & Gold (weekend price).
    2. Check Global News.
    3. Check Fear & Greed Index (approximate if unknown).
    
    Logic:
    - BTC > +1% = BULLISH.
    - BTC < -1% = BEARISH.
    - Else NEUTRAL.
    
    Populate the JSON schema with 4 indices (BTC, Gold, Silver, EUR/USD).
  `;

  try {
    // Using gemini-2.0-flash for better stability
    const rawData = await generateWithFallback('gemini-2.0-flash', prompt, overviewSchema, true);
    
    let validatedSentiment = Sentiment.NEUTRAL;
    const s = (rawData.sentiment || "").toUpperCase();
    if (s === "BULLISH") validatedSentiment = Sentiment.BULLISH;
    if (s === "BEARISH") validatedSentiment = Sentiment.BEARISH;

    return {
        sentiment: validatedSentiment,
        predictionTitle: rawData.predictionTitle || "Market Outlook",
        predictionReasoning: rawData.predictionReasoning || "Analysis complete.",
        fearAndGreed: rawData.fearAndGreed || { value: 50, label: "Neutral", lastUpdated: "Unknown" },
        indices: rawData.indices || [],
        lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  } catch (error) {
    console.error("Overview Error:", error);
    throw error;
  }
};

export const fetchMarketDetails = async (): Promise<MarketDetails> => {
  const today = new Date().toDateString();
  const prompt = `
    Date: ${today}.
    1. Find 4 financial news headlines from the weekend.
    2. Find 3 companies reporting earnings next week (or major economic events).
  `;

  try {
    const rawData = await generateWithFallback('gemini-2.0-flash', prompt, detailsSchema, true);
    return {
        news: rawData.news || [],
        earnings: rawData.earnings || [],
    };
  } catch (error) {
    console.error("Details Error:", error);
    throw error;
  }
};