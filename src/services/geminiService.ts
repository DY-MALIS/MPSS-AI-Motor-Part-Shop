import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function identifyPart(imageB64: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: "Identify this motor spare part. Suggest the standard name, likely brand (if visible), and common vehicle models it fits. Format as JSON: { 'name': '...', 'models': ['...'] }" },
          { inlineData: { mimeType: "image/jpeg", data: imageB64 } }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Identification Error:", error);
    return null;
  }
}

export async function queryInventory(query: string, inventoryContext: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an AI assistant for a Motor Part Shop. 
      Context: ${inventoryContext}
      Question: ${query}
      Answer concisely like a shop manager.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Query Error:", error);
    return "I'm sorry, I couldn't process that query right now.";
  }
}
