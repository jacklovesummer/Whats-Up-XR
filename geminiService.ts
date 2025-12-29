
import { GoogleGenAI } from "@google/genai";
import { Language } from "./types";

const API_KEY = process.env.API_KEY;

export const getAppInsight = async (appName: string, lang: Language): Promise<string> => {
  if (!API_KEY) return lang === 'zh' ? "AI 见解不可用（无 API 密钥）。" : "AI Insights unavailable (No API Key).";

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const languageName = lang === 'zh' ? 'Chinese' : 'English';
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a short, 2-sentence expert summary of the current state and community reception of the XR application "${appName}". 
      Respond ONLY in ${languageName}. Focus on why it is popular or what unique technology it uses.`,
    });
    return response.text || (lang === 'zh' ? "未找到见解。" : "No insights found.");
  } catch (error) {
    console.error("Gemini Error:", error);
    return lang === 'zh' ? "获取 AI 见解时出错。" : "Error fetching AI insights.";
  }
};
