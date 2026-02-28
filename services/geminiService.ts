
import { GoogleGenAI, Type } from "@google/genai";
import { Priority } from "../types";

export const refineTaskWithAI = async (title: string, description: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Refina esta tarea para una agenda. Haz el título conciso y la descripción más profesional y clara.
    Título original: ${title}
    Descripción original: ${description}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          refinedTitle: { type: Type.STRING },
          refinedDescription: { type: Type.STRING },
          suggestedPriority: { 
            type: Type.STRING,
            enum: ['baja', 'media', 'alta']
          }
        },
        required: ["refinedTitle", "refinedDescription", "suggestedPriority"]
      }
    }
  });

  try {
    return JSON.parse(response.text) as {
      refinedTitle: string;
      refinedDescription: string;
      suggestedPriority: Priority;
    };
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    return null;
  }
};
