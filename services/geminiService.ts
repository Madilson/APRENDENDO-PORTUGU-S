
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getEducationalFeedback(userInput: string, context: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Avalie o seguinte texto de um estudante de ensino fundamental sobre "${context}". 
      Dê um feedback curto, incentivador e educativo em português. 
      Texto do aluno: "${userInput}"`,
      config: {
        systemInstruction: "Você é um professor de português carinhoso e motivador, estilo Paulo Freire. Seu objetivo é incentivar o letramento e o uso social da língua.",
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Muito bem! Continue praticando para se tornar um mestre das palavras.";
  }
}

export async function getTutorTip(moduleTitle: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Dê uma dica rápida e divertida sobre o tema: ${moduleTitle}. Seja breve.`,
      config: {
        systemInstruction: "Você é o 'Lugu', um personagem guia amigável de uma cartilha de português.",
      }
    });
    return response.text;
  } catch (error) {
    return "Estudar português é descobrir novos mundos através das palavras!";
  }
}
