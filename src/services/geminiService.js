import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Ensure API key is set
let genAI = null;
if (API_KEY) {
  genAI = new GoogleGenerativeAI(API_KEY);
}

/**
 * Process natural language command to determine action.
 * @param {string} commandText - Natural language sentence (e.g. "turn on fan")
 * @returns {Promise<{device: string, action: string} | null>}
 */
export const interpretCommand = async (commandText) => {
  if (!genAI) {
    console.error("Gemini API key is not configured.");
    return null;
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `
Convert the following sentence into a structured JSON response.
Determine the target device (either "light" or "fan") and the desired action ("on" or "off").
If both are mentioned, pick the one that is the primary focus of the command.
Respond with purely JSON, no markdown formatting or extra text.

Example format:
{"device": "light", "action": "on"}
{"device": "fan", "action": "off"}

Sentence to process: "${commandText}"
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();
    
    // Sometimes the model wraps JSON in markdown blocks like \`\`\`json, strip it
    if (text.startsWith("\`\`\`json")) {
      text = text.replace(/^\`\`\`json/, '').replace(/\`\`\`$/, '').trim();
    } else if (text.startsWith("\`\`\`")) {
      text = text.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '').trim();
    }
    
    const parsed = JSON.parse(text);
    return parsed;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return null;
  }
};
