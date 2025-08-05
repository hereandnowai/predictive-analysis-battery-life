import { GoogleGenAI, Type } from "@google/genai";
import type { BatteryAnalysis } from '../types.ts';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const formatPrompt = (data: Record<string, string | number>) => {
  const dataString = Object.entries(data)
    .map(([key, value]) => {
        let formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
        let formattedValue = value;
        if (key === 'age') formattedValue = `${value} years`;
        if (key === 'dailyUsage') formattedValue = `${value} hours`;
        if (key === 'temperature') formattedValue = `${value}°C`;
        if (key === 'dod') formattedValue = `${value}%`;
        return `- ${formattedKey}: ${formattedValue}`;
    })
    .join('\n');
  
  return `
    You are an AI assistant in an app called "Predictive Analytics (Battery Life)".
    Your goal is to help users predict battery health and remaining useful life (RUL) based on the information they provide manually.
    
    Please analyze the following battery usage data and provide a report.

    **Input Data:**
    ${dataString}

    **Your Task:**
    1.  Predict the current Battery Health Score as a percentage (e.g., 75).
    2.  Estimate the Remaining Useful Life (RUL) in a user-friendly string (e.g., "Approx. 100 cycles left" or "Approx. 90 days").
    3.  Provide a concise alert message warning about potential issues like overheating, fast degradation, etc., based on the data.
    4.  Suggest 3-5 actionable, personalized tips to help the user extend battery life based on their specific input data.
  `;
};

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        healthScore: {
            type: Type.NUMBER,
            description: "The predicted battery health score as a percentage, from 0 to 100."
        },
        rul: {
            type: Type.STRING,
            description: "The estimated remaining useful life (RUL) in days or charge cycles."
        },
        alert: {
            type: Type.STRING,
            description: "A concise alert about accelerated degradation, highlighting the primary causes."
        },
        tips: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING
            },
            description: "A list of 3-5 personalized tips to extend battery life."
        }
    },
    required: ["healthScore", "rul", "alert", "tips"]
};

export const analyzeBattery = async (userData: Record<string, string | number>): Promise<BatteryAnalysis> => {
  try {
    const prompt = formatPrompt(userData);

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            systemInstruction: "You are an AI assistant designed to help users understand and predict the condition of their battery. Your analysis should be clear, friendly, and informative. Respond ONLY with a valid JSON object that strictly adheres to the provided schema.",
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        },
    });

    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText) as BatteryAnalysis;
    return parsedData;

  } catch (error) {
    console.error("Error analyzing battery data:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to get analysis from AI: ${error.message}`);
    }
    throw new Error("An unknown error occurred during AI analysis.");
  }
};