import { GoogleGenAI } from "@google/genai";
import { MESTRE_IA_PROMPTS } from "./prompts";
import { getCustomPrompts, checkAiAvailability, incrementUsageCost, getAppProducts } from "./mockFirebase";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface FlowInput {
  [key: string]: string;
}

const interpolatePrompt = (prompt: string, variables: FlowInput): string => {
  return prompt.replace(/\{\{(\w+)\}\}/g, (match, key) => variables[key] || match);
};

export async function callMestreIA(flowId: string, inputs: FlowInput) {
  await checkAiAvailability();

  // 1. TENTA RECUPERAR CONTEXTO ESTRATÉGICO OU CLÍNICO
  let extraContext = "";
  
  // Se for uma criação de curso de terapia, injeta o protocolo científico
  if (inputs.category === 'therapy_master' || (inputs as any).therapyConfig) {
      const therapy = (inputs as any).therapyConfig;
      extraContext = `
        [PROTOCOLO CLÍNICO ATIVO - MESTRE DA TERAPIA]
        Base Teórica: ${therapy?.baseTeorica || 'TCC'}
        Elementos Obrigatórios: ${therapy?.elementos?.join(', ') || 'Psicoeducação'}
        Restrições Rigorosas: 
        - Linguagem neutra e científica (sem espiritualização).
        - Foco em autonomia e consciência.
        - Normalização emocional constante.
        - Diferenciação entre emoção, pensamento e comportamento.
        - Aviso implícito sobre limites em trauma profundo.
        - Sugestão de triagem leve/moderado e encaminhamento externo.
      `;
  } else if (inputs.product || inputs.productLink) {
      const prods = await getAppProducts();
      const product = prods.find(p => 
        p.name.toLowerCase().includes(String(inputs.product || "").toLowerCase()) ||
        p.landingPage.includes(String(inputs.productLink || ""))
      );

      if (product && product.dna) {
          extraContext = `
            [DNA DO PRODUTO ATIVO - ASSERTIVIDADE: ${product.dna.alignmentScore}%]
            Você deve usar OBRIGATORIAMENTE os seguintes fundamentos do DNA deste produto:
            - Dor que elimina: ${product.dna.sevenGoldenQuestions.painEliminated}
            - Desejo de status: ${product.dna.sevenGoldenQuestions.statusAndEnvy}
            - Ganhos financeiros: ${product.dna.sevenGoldenQuestions.moneyGainOrSave}
            - Persona Real Validada: ${product.dna.idealPersona.ageRange}, ${product.dna.idealPersona.gender}.
          `;
      }
  }

  const customPrompts = await getCustomPrompts();
  const promptTemplate = customPrompts[flowId] || (MESTRE_IA_PROMPTS as any)[flowId];
  
  if (!promptTemplate) throw new Error(`Flow ID '${flowId}' não encontrado.`);

  const finalPrompt = `${extraContext}\n\n${interpolatePrompt(promptTemplate, inputs)}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: finalPrompt,
    });

    const text = response.text;
    if (!text) throw new Error("IA retornou resposta vazia.");

    await incrementUsageCost(0.10);

    return {
      output: text,
      previewImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop",
      status: "completed"
    };

  } catch (error) {
    console.error("Mestre IA Error:", error);
    throw new Error("Falha ao processar solicitação na IA.");
  }
}

/**
 * Gera uma imagem de capa estratégica para o curso
 */
export async function generateCourseCoverImage(inputs: { title: string, niche: string, category: string, transformation: string }) {
    await checkAiAvailability();

    // Primeiro, usamos o Mestre IA para criar a descrição visual perfeita baseada no nicho
    const promptInputs: FlowInput = {
        title: inputs.title,
        niche: inputs.niche,
        category: inputs.category,
        transformation: inputs.transformation
    };

    const descriptionPrompt = interpolatePrompt(MESTRE_IA_PROMPTS.course_cover_designer, promptInputs);
    
    const descriptionRes = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: descriptionPrompt
    });

    const visualDescription = descriptionRes.text;

    // Agora enviamos essa descrição para o gerador de imagem
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{ text: visualDescription || `Capa para curso de ${inputs.niche}: ${inputs.title}` }],
        config: {
            imageConfig: { aspectRatio: "1:1" }
        }
    });

    let imageUrl = "";
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        }
    }

    if (!imageUrl) throw new Error("Falha ao processar imagem de capa.");
    await incrementUsageCost(1.50);
    return imageUrl;
}

/**
 * Gera uma logomarca específica para a Escola/Portal
 */
export async function generateSchoolLogo(inputs: { title: string, description: string }) {
    await checkAiAvailability();

    // 1. Otimizar a descrição da logo com texto técnico
    const promptInputs: FlowInput = {
        title: inputs.title,
        description: inputs.description
    };

    const descriptionPrompt = interpolatePrompt(MESTRE_IA_PROMPTS.logo_designer, promptInputs);
    
    const descriptionRes = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: descriptionPrompt
    });

    const optimizedPrompt = descriptionRes.text;

    // 2. Gerar a imagem
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{ text: optimizedPrompt || `Vector logo for brand ${inputs.title}. Minimalist, professional. ${inputs.description}` }],
        config: {
            imageConfig: { aspectRatio: "1:1" }
        }
    });

    let imageUrl = "";
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        }
    }

    if (!imageUrl) throw new Error("Falha ao gerar logo.");
    await incrementUsageCost(2.00); // Higher cost for logos
    return imageUrl;
}

/**
 * Gera um Quiz Educacional baseado no conteúdo da aula
 */
export async function generateQuizFromLesson(lessonData: { 
    title: string, 
    description: string, 
    videoUrl?: string,
    materials?: string[] 
}) {
    await checkAiAvailability();

    const prompt = `
    Atue como um Professor Especialista e Criador de Conteúdo Educacional.
    Sua tarefa é criar um Quiz de Fixação para uma aula de um curso online.
    
    Analise o seguinte contexto da aula para elaborar as perguntas:
    - Título da Aula: "${lessonData.title}"
    - Descrição/Resumo: "${lessonData.description}"

    RETORNE APENAS UM JSON VÁLIDO COM A SEGUINTE ESTRUTURA:
    {
      "title": "Quiz: ${lessonData.title}",
      "minPassPercent": 70,
      "successMessage": "Excelente! Você dominou este tópico.",
      "failMessage": "Revise a aula e tente novamente para fixar o conhecimento.",
      "questions": [
        {
          "id": "q1",
          "text": "Texto da pergunta aqui?",
          "options": ["Opção A", "Opção B", "Opção C", "Opção D"],
          "correctOptionIndex": 0
        }
      ]
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text;
        if (!text) throw new Error("IA não gerou o quiz.");

        await incrementUsageCost(2.0); 

        return JSON.parse(text);
    } catch (error) {
        console.error("Erro ao gerar Quiz:", error);
        throw new Error("Falha ao gerar o Quiz via IA.");
    }
}

/**
 * Função exclusiva para a Nexus IA auxiliar o suporte.
 * Cruza dados do ticket com performance real do aluno/parceiro.
 */
export async function getNexusSupportAdvice(context: {
    ticketContent: string,
    userData: any,
    userResults?: any,
    userRole: string
}) {
    await checkAiAvailability();

    try {
        const prompt = `
            Você é a Nexus IA operando em Modo Suporte Estratégico.
            Sua missão é ajudar o agente de suporte humano a resolver o problema de um ${context.userRole}.

            DADOS DO USUÁRIO:
            ${JSON.stringify(context.userData)}

            RESULTADOS/MÉTRICAS ATUAIS:
            ${JSON.stringify(context.userResults || 'N/A')}

            CONTEÚDO DO TICKET:
            "${context.ticketContent}"

            DIRETRIZES:
                1. Analise se o usuário está seguindo o método (veja postagens e progresso).
                2. Se for reclamação de resultados, identifique o gargalo real (ex: falta consistência).
                3. Se for pedido de reembolso, verifique se está na garantia (7 dias) e sugere uma estratégia de retenção.
                4. Forneça 3 pontos de ação claros para o agente humano falar com o usuário.
                
            Responda em Português, formato JSON:
            {"diagnosis": "resumo da situação", "advice": ["dica 1", "dica 2", "dica 3"], "isEligibleForRefund": boolean}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        await incrementUsageCost(0.20);

        return JSON.parse(response.text || '{}');
    } catch (error) {
        console.error("Nexus Support Error:", error);
        return { diagnosis: "Erro ao conectar com Nexus IA.", advice: ["Tente diagnosticar manualmente o progresso do aluno."], isEligibleForRefund: false };
    }
}

export async function getSalesCoachTips(salesPersonName: string, performanceData: any) {
    await checkAiAvailability();
    try {
        const prompt = `
            Você é a Nexus IA, o cérebro do Mestre dos Negócios 50X.
            Analise os dados do vendedor "${salesPersonName}" e do atual Top 1 do ranking.
            DADOS: ${JSON.stringify(performanceData)}
            
            MISSÃO: Identificar o que o Top 1 está fazendo de diferente (ex: conversão mais alta, atendimento mais rápido) e entregar 3 dicas curtas e "brutais" para o vendedor replicar o comportamento de elite. 
            Fale sobre gatilhos mentais, velocidade e tom de voz.
            
            Retorne em Português, formato JSON: 
            {"tips": ["dica 1", "dica 2", "dica 3"], "top1_insight": "insight sobre o lider"}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        await incrementUsageCost(0.15);

        return JSON.parse(response.text || '{"tips": [], "top1_insight": ""}');
    } catch (error) {
        return { tips: ["Foque no tempo de resposta.", "Use o áudio.", "Gatilho de Escassez."], top1_insight: "O líder atual responde em 45s." };
    }
}
