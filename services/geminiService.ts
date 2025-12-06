import { GoogleGenAI } from "@google/genai";
import { extractBase64Data } from "../utils/fileUtils";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const editImageWithGemini = async (
  imageBase64: string,
  prompt: string
): Promise<string> => {
  try {
    const { mimeType, data } = extractBase64Data(imageBase64);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Iterate through parts to find the image part
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           // Construct a data URL for the frontend to display
           return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }
    
    // Fallback if no image is found but text is present (error case usually for this app)
    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text);
    if (textPart?.text) {
        throw new Error(`The model returned text instead of an image: "${textPart.text}"`);
    }

    throw new Error("No image data found in the response.");
  } catch (error) {
    console.error("Error editing image with Gemini:", error);
    throw error;
  }
};
