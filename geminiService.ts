
import { GoogleGenAI } from "@google/genai";
import { Language } from "./types";

/**
 * Fetches an expert summary for an XR application using Gemini AI.
 * Adheres to @google/genai SDK guidelines: direct process.env usage and property-based text extraction.
 */
export const getAppInsight = async (appName: string, lang: Language): Promise<string> => {
  // Use process.env.API_KEY directly when initializing the client instance.
  // We initialize the client right before the call to ensure the latest environment context.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const languageName = lang === 'zh' ? 'Chinese' : 'English';
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a short, 2-sentence expert summary of the current state and community reception of the XR application "${appName}". 
      Respond ONLY in ${languageName}. Focus on why it is popular or what unique technology it uses.`,
    });
    
    // Extract generated text using the .text property directly (not as a function call).
    return response.text || (lang === 'zh' ? "未找到见解。" : "No insights found.");
  } catch (error) {
    console.error("Gemini Error:", error);
    return lang === 'zh' ? "获取 AI 见解时出错。" : "Error fetching AI insights.";
  }
};
