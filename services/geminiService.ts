import { GoogleGenAI, Modality, GenerateContentResponse, FunctionDeclaration, Tool, Type } from '@google/genai';
import type { Chat } from '@google/genai';

let ai: GoogleGenAI;

function getAiInstance() {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
}

const getWeatherFunctionDeclaration: FunctionDeclaration = {
  name: 'get_weather',
  description: "Get the current weather for the user's location.",
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

export const getWeatherTool: Tool = {
    functionDeclarations: [getWeatherFunctionDeclaration]
};

export const fetchWeatherForCoords = async (lat: number, lon: number): Promise<string> => {
    try {
        const ai = getAiInstance();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `What is the current weather at latitude ${lat} and longitude ${lon}? Provide only the temperature and a one-word condition (e.g., 'clear', 'cloudy', 'rainy').`,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching weather data from Gemini:", error);
        return "Sorry, I was unable to retrieve the weather information.";
    }
};

export const getChatResponse = async (chat: Chat, prompt: string): Promise<GenerateContentResponse> => {
  const result = await chat.sendMessage({ message: prompt });
  return result;
};

export const getTextToSpeech = async (text: string, voiceName: string = 'Kore'): Promise<string | null> => {
    try {
        const ai = getAiInstance();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Say it with a calm, professional, and slightly futuristic tone: ${text}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;

    } catch (error) {
        console.error("Error in getTextToSpeech:", error);
        return null;
    }
};