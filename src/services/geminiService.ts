import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY!;
const ai = new GoogleGenAI({ apiKey });

export const chatModel = "gemini-3-flash-preview";
export const reportModel = "gemini-3.1-pro-preview";

export interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

export const generateReport = async (data: any, query: string) => {
  const prompt = `
    You are a financial analyst. Based on the following financial data from a DWH, generate a comprehensive report.
    The user's query was: "${query}"
    
    Data:
    ${JSON.stringify(data, null, 2)}
    
    Requirements:
    - Use Markdown for formatting.
    - Include summaries, trends, and actionable insights.
    - If there are transactions, categorize them.
    - If there are budgets, compare spent vs limit.
    - Be professional and concise.
  `;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: reportModel,
    contents: [{ parts: [{ text: prompt }] }],
  });

  return response.text;
};

export const generateQueryIntent = async (userMessage: string) => {
  const prompt = `
    You are a data assistant for a financial DWH. 
    The DWH has the following collections:
    - "accounts": { name, type, balance, currency, ownerId, createdAt }
    - "transactions": { accountId, amount, category, description, date, ownerId, type }
    - "budgets": { category, limit, spent, period, ownerId }
    
    Based on the user's message: "${userMessage}"
    Determine which collections need to be queried and what filters should be applied.
    
    Return a JSON object with:
    {
      "collections": ["accounts", "transactions", "budgets"],
      "filters": {
        "transactions": { "category": "Food", "type": "expense" },
        "accounts": { "type": "checking" }
      },
      "explanation": "Briefly explain what you are looking for."
    }
  `;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: chatModel,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          collections: { type: Type.ARRAY, items: { type: Type.STRING } },
          filters: { type: Type.OBJECT },
          explanation: { type: Type.STRING }
        },
        required: ["collections", "explanation"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const startChat = (systemInstruction: string) => {
  return ai.chats.create({
    model: chatModel,
    config: {
      systemInstruction,
    },
  });
};
