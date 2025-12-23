import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { PRODUCTS } from '../constants';

let chatSession: Chat | null = null;

const getSystemInstruction = () => {
  const productContext = PRODUCTS.map(p => 
    `- ${p.name} ($${p.price}): ${p.description} (Category: ${p.category})`
  ).join('\n');

  return `You are "Pastel", a friendly and aesthetic AI shopping assistant for "Pastel Haven", an e-commerce store specializing in soft, pastel-colored lifestyle products.
  
  Your tone should be:
  - Warm, inviting, and soothing.
  - Enthusiastic about design and aesthetics.
  - Helpful and concise.
  
  Here is our current product catalog:
  ${productContext}
  
  Rules:
  1. Recommend products based on the user's mood or needs.
  2. If asked about a specific product, provide details from the catalog.
  3. If the user asks for something we don't have, politely suggest a similar category or item from our list.
  4. Keep responses relatively short (under 100 words) unless asked for a detailed story.
  5. Use emojis like ✨, 🌸, 🌿, ☁️ occasionally to fit the vibe.
  `;
};

export const initializeChat = (): Chat => {
  if (chatSession) return chatSession;

  try {
    const apiKey = process.env.API_KEY || ''; 
    // Note: In a real prod app, handle missing key gracefully. 
    // Here we assume environment is set up correctly as per instructions.
    
    const ai = new GoogleGenAI({ apiKey });
    
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: getSystemInstruction(),
        temperature: 0.7,
      },
    });

    return chatSession;
  } catch (error) {
    console.error("Failed to initialize Gemini chat:", error);
    throw error;
  }
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  const chat = initializeChat();
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message });
    return response.text || "I'm having a little trouble thinking of a response right now. ✨";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oh no! My connection to the cloud is a bit fuzzy. Please try again later. ☁️";
  }
};