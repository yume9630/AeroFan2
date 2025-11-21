import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FanSpeed, FanMode, AIResponse } from '../types';

// Initialize Gemini
// Note: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const interpretFanCommand = async (userInput: string, currentTemp: number): Promise<AIResponse | null> => {
  try {
    const modelId = "gemini-2.5-flash";
    
    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        speed: {
          type: Type.INTEGER,
          description: "0 for OFF, 1 for LOW, 2 for MEDIUM, 3 for HIGH",
        },
        mode: {
          type: Type.STRING,
          enum: ["COOL", "WARM"],
          description: "The temperature mode of the fan.",
        },
        isOscillating: {
          type: Type.BOOLEAN,
          description: "Whether the fan should oscillate (move back and forth).",
        },
        reasoning: {
          type: Type.STRING,
          description: "Short friendly message explaining the adjustment.",
        }
      },
      required: ["speed", "mode", "isOscillating", "reasoning"],
    };

    const prompt = `
      You are a smart home fan controller. 
      Current simulated room temperature is ${currentTemp}°C.
      The user says: "${userInput}".
      Determine the best fan settings.
      If the user implies they are cold, use WARM mode or lower speed.
      If the user implies they are hot, use COOL mode and higher speed.
      If the user asks for "nature" or "breeze", maybe use oscillation.
    `;

    const result = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    if (result.text) {
      const data = JSON.parse(result.text);
      // Map integer speed to Enum
      let mappedSpeed = FanSpeed.OFF;
      if (data.speed === 1) mappedSpeed = FanSpeed.LOW;
      if (data.speed === 2) mappedSpeed = FanSpeed.MEDIUM;
      if (data.speed >= 3) mappedSpeed = FanSpeed.HIGH;

      return {
        speed: mappedSpeed,
        mode: data.mode as FanMode,
        isOscillating: data.isOscillating,
        reasoning: data.reasoning
      };
    }
    return null;
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return null;
  }
};
