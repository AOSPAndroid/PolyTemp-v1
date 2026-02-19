
import { GoogleGenAI } from "@google/genai";
import { CityData, TempForecast } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_PROMPT = `
You are a precision weather data aggregator for financial prediction markets. 
Your task is to find the MOST ACCURATE and RECENT temperature data for specific airport stations.
Focus on:
1. Current recorded Max Temperature for today (Settlement data).
2. High-resolution model forecasts (AROME for UK, HRRR for US, ECMWF for Miami).
3. Forecasted daily highs for the next 2 days.

Respond ONLY with a JSON object. No markdown, no conversational text.
The JSON must follow this exact structure:
{
  "cities": [
    {
      "id": "london",
      "name": "London",
      "station": "EGLL / Heathrow",
      "currentTemp": number,
      "todayMaxSoFar": number,
      "unit": "C",
      "forecasts": {
        "today": [{"high": number, "source": string}],
        "tomorrow": [{"high": number, "source": string}],
        "dayAfter": [{"high": number, "source": string}]
      }
    },
    ...
  ]
}
`;

export const fetchWeatherData = async (): Promise<{ cities: CityData[], searchSources: { title: string, uri: string }[] }> => {
  const prompt = `
    Find weather data for these locations:
    1. London Heathrow (EGLL): Current temp, today's max so far, and high-res forecast (Met Office, AROME) for today, tomorrow, and day-after.
    2. Dallas/Fort Worth (KDFW): Current temp, today's max so far, and high-res forecast (NWS, HRRR) for today, tomorrow, and day-after.
    3. Miami Intl (KMIA): Current temp, today's max so far, and high-res forecast (NWS, ECMWF) for today, tomorrow, and day-after.
    
    For Dallas and Miami, provide values in Fahrenheit. For London, provide values in Celsius.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json"
    },
  });

  const rawJson = response.text || "{}";
  let data;
  try {
    data = JSON.parse(rawJson);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Invalid data format received from intelligence engine.");
  }

  const searchSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || 'Weather Source',
    uri: chunk.web?.uri || ''
  })).filter((s: any) => s.uri) || [];

  return {
    cities: data.cities || [],
    searchSources: searchSources
  };
};
