
import { GoogleGenAI } from "@google/genai";
import { GeminiMessage } from "../types";

const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | null = null;
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  // In a real app, you'd handle this more gracefully.
  // For this simulation, we'll log an error.
  console.error("Gemini API key not found. Please set the API_KEY environment variable.");
}

// Updated model to gemini-3-flash-preview for Basic Text Tasks
const model = 'gemini-3-flash-preview';

const systemInstruction = `Você é o "Coach IA 15X", um mentor de negócios de classe mundial. Sua missão é fornecer conselhos práticos, estratégicos e inspiradores para ajudar empreendedores a escalar seus negócios em 15 vezes. Use uma linguagem clara, direta e motivadora. Sempre que possível, forneça exemplos práticos e planos de ação passo a passo. Seja conciso mas poderoso.`;

export async function* getBusinessAdviceStream(
  prompt: string,
  history: GeminiMessage[] = []
): AsyncGenerator<string> {
   if (!ai) {
    for (const word of "Chave de API da Gemini não configurada. Por favor, configure-a para usar o Coach de IA.".split(" ")) {
        yield word + " ";
        await new Promise(res => setTimeout(res, 50));
    }
    return;
  }
  
  try {
      const chat = ai.chats.create({
        model: model,
        config: { systemInstruction },
        history,
      });

      const result = await chat.sendMessageStream({ message: prompt });
      for await (const chunk of result) {
        yield chunk.text;
      }
  } catch (error: any) {
      console.error("Coach IA Error:", error);
      if (error.status === 429 || error.code === 429 || error.message?.includes('429') || error.message?.includes('quota')) {
          const mockMsg = "⚠️ [MODO DEV - COTA EXCEDIDA] \n\nNo momento, atingimos o limite gratuito da API do Google. \n\nMas não pare! Em um cenário real, eu diria: 'Foque no LTV do seu cliente e otimize o funil de vendas'. \n\nTente novamente em alguns instantes.";
          for (const word of mockMsg.split(" ")) {
              yield word + " ";
              await new Promise(res => setTimeout(res, 50));
          }
      } else {
          yield "Ocorreu um erro ao conectar com o Coach. Tente novamente.";
      }
  }
}
