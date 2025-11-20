
import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTechSpec = async (
  features: string[], 
  techStack: string
): Promise<string> => {
  const prompt = `
    Ты — старший технический архитектор (Senior Technical Architect). 
    Твоя задача — составить подробное Техническое Задание (ТЗ) для разработки музыкального приложения на основе предоставленных данных.
    
    Функционал:
    ${features.join('\n')}
    
    Технический стек:
    ${techStack}
    
    Сгенерируй структурированный документ в формате Markdown, включающий:
    1. Введение и цели проекта.
    2. Подробное описание функциональных требований (по пунктам).
    3. Архитектура системы (Backend, Mobile, Database).
    4. Требования к API и интеграции с ML моделями.
    5. Оценка рисков и необходимые библиотеки (Librosa, Essentia и т.д.).
    
    Пиши профессиональным техническим языком на русском.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Не удалось сгенерировать спецификацию.";
  } catch (error) {
    console.error("Gemini Spec Generation Error:", error);
    throw error;
  }
};

export const analyzeAudioSnippet = async (base64Audio: string, mimeType: string): Promise<any> => {
  try {
    // Define the schema for detailed analysis including timeline events
    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.OBJECT,
          properties: {
            mood: { type: Type.STRING },
            energy: { type: Type.NUMBER },
            positivity: { type: Type.NUMBER },
            key: { type: Type.STRING },
            bpm: { type: Type.NUMBER },
            timeSignature: { type: Type.STRING },
            scale: { type: Type.STRING }
          }
        },
        instruments: { type: Type.ARRAY, items: { type: Type.STRING } },
        timeline: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              startTime: { type: Type.NUMBER },
              endTime: { type: Type.NUMBER },
              label: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['structure', 'chord', 'mood', 'dynamics'] },
              description: { type: Type.STRING }
            }
          }
        },
        vocalAnalysis: {
          type: Type.OBJECT,
          properties: {
            pitchAccuracy: { type: Type.NUMBER },
            vibratoQuality: { type: Type.STRING },
            technique: { type: Type.STRING }
          }
        }
      }
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Audio
            }
          },
          {
            text: `Выполни глубокий музыковедческий анализ этого аудиофрагмента.
            
            Мне нужно получить:
            1. Общие характеристики (тональность, BPM, настроение).
            2. Временную шкалу событий (timeline) для визуализации. Разбей аудио на сегменты:
               - structure: вступление, куплет, припев, и т.д.
               - chord: предполагаемые аккорды или гармонические функции в конкретные моменты времени.
               - dynamics: изменения громкости/интенсивности (pp, mf, ff).
            3. Если слышен вокал, оцени его качество.
            
            Временные метки (startTime, endTime) должны быть в секундах, относительных началу фрагмента.
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Audio Analysis Error:", error);
    // Fallback mock data in case of API failure
    return {
      summary: {
        mood: "Ошибка анализа",
        energy: 0,
        positivity: 0,
        key: "N/A",
        bpm: 0,
        timeSignature: "4/4",
        scale: "N/A"
      },
      instruments: [],
      timeline: [],
      vocalAnalysis: { pitchAccuracy: 0, vibratoQuality: "N/A", technique: "N/A" }
    };
  }
};
