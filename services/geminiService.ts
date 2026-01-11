
import { GoogleGenAI, Type } from "@google/genai";
import { GiftTheme } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateCustomTheme = async (prompt: string): Promise<GiftTheme> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a magical fluid gift theme based on this description: "${prompt}". Return a JSON object for a wallpaper app.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          primaryColor: { type: Type.STRING, description: "Hex color code" },
          secondaryColor: { type: Type.STRING, description: "Hex color code" },
          background: { type: Type.STRING, description: "CSS background value (gradient or solid)" },
          fluidSpeed: { type: Type.NUMBER, description: "Range 0.5 to 2.5" },
          viscosity: { type: Type.NUMBER, description: "Range 0.8 to 0.99" },
          particleSize: { type: Type.NUMBER, description: "Range 15 to 40" },
          description: { type: Type.STRING }
        },
        required: ["name", "primaryColor", "secondaryColor", "background", "fluidSpeed", "viscosity", "particleSize", "description"]
      }
    }
  });

  const data = JSON.parse(response.text);
  return {
    ...data,
    id: Math.random().toString(36).substr(2, 9),
    giftTypes: ['gift1', 'gift2', 'gift3'] // Default gift keys
  };
};
