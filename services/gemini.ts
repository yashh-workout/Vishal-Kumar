import { GoogleGenAI, Type } from '@google/genai';
import { AIGeneratedRoutine } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const generateWorkoutPlan = async (
  goal: string,
  equipment: string,
  duration: string,
  experience: string,
  focus: string,
  persona: string
): Promise<AIGeneratedRoutine> => {
  const ai = getClient();
  
  const prompt = `Act as a world-class fitness coach with the persona of "${persona}".
  Create a highly detailed workout routine.
  
  User Profile:
  - Experience Level: ${experience}
  - Primary Goal: ${goal}
  - Available Equipment: ${equipment}
  - Time Constraint: ${duration}
  - Specific Workout Focus: ${focus}
  
  Instructions:
  1. The "routineName" should be catchy and match the ${persona} vibe.
  2. The "description" should be written in the voice of the ${persona} (e.g., if Drill Sergeant, be intense; if Scientist, be technical).
  3. Select optimal exercises based on the Focus and Equipment.
  4. Provide accurate sets, reps, and rest periods suitable for the goal.
  
  Provide strictly structured JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          routineName: { type: Type.STRING },
          description: { type: Type.STRING },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                sets: { type: Type.INTEGER },
                reps: { type: Type.STRING },
                restSeconds: { type: Type.INTEGER },
                muscleGroup: { type: Type.STRING }
              },
              required: ['name', 'sets', 'reps', 'muscleGroup']
            }
          }
        },
        required: ['routineName', 'exercises']
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as AIGeneratedRoutine;
};