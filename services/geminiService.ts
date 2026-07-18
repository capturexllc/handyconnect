
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ServiceCategory } from "../types";
import { GEMINI_API_KEY } from "../constants";

// Ensure API_KEY is handled as per instructions.
// The application will not function if process.env.API_KEY is not set in the environment.
// For client-side, this key would typically be proxied via a backend for security.
// However, per instructions, using process.env.API_KEY directly.
let ai: GoogleGenAI | null = null;
if (GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
} else {
    console.warn("Gemini API key not found. AI features will be disabled. Ensure process.env.API_KEY is set.");
}

export const generateServiceDescription = async (keywords: string, category: ServiceCategory): Promise<string> => {
  if (!ai) {
    throw new Error("Gemini API client is not initialized. API key might be missing.");
  }
  if (!keywords.trim()) {
    throw new Error("Keywords cannot be empty for AI generation.");
  }

  const model = 'gemini-2.5-flash-preview-04-17';
  
  const prompt = `You are an expert copywriter for handyman services.
  Craft a compelling and concise service description for a handyman.
  The service falls under the category: "${category}".
  The handyman wants to highlight skills related to these keywords: "${keywords}".
  The description should be professional, trustworthy, and emphasize reliability and quality.
  Keep the description under 70 words. Do not use markdown formatting.
  Focus on benefits for the customer.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            temperature: 0.7, // For creative but not too wild text
            topK: 40,
            topP: 0.95,
            // For tasks like this, thinkingConfig: { thinkingBudget: 0 } (disabling thinking) might make it faster 
            // but potentially lower quality. For copywriting, default (enabled) is often better.
            // Omit thinkingConfig to use default (thinking enabled).
        }
    });
    
    const text = response.text;
    if (!text) {
        throw new Error("No text response from Gemini API.");
    }
    return text.trim();

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes("API key not valid")) {
        throw new Error("Gemini API key is not valid. Please check your configuration.");
    }
    throw new Error("Failed to generate description using AI. Please try again later or write one manually.");
  }
};
