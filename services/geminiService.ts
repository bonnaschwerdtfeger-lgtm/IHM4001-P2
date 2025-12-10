import { GoogleGenAI, Schema, Type } from "@google/genai";
import { JiscScores, SoftSkill, SwotData, Profile, PdpAnalysis } from "../types";

const getClient = () => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API_KEY is missing.");
    return new GoogleGenAI({ apiKey });
  } catch (e) {
    console.error("Error initializing Gemini client:", e);
    throw e;
  }
};

const cleanJson = (text: string | undefined): string => {
  if (!text) return "{}";
  // Remove markdown code blocks and any leading/trailing non-json characters if possible
  let cleaned = text.replace(/```json/g, '').replace(/```/g, '');
  // Attempt to find the first { and last }
  const firstOpen = cleaned.indexOf('{');
  const lastClose = cleaned.lastIndexOf('}');
  if (firstOpen !== -1 && lastClose !== -1) {
    cleaned = cleaned.substring(firstOpen, lastClose + 1);
  }
  return cleaned.trim();
};

// Check if error indicates a temporary service issue
const isOverloaded = (error: any): boolean => {
  // Check standard status/code properties
  if (error?.status === 503 || error?.code === 503) return true;
  
  // Check message string
  const msg = error?.message || '';
  if (msg.includes('503') || msg.toLowerCase().includes('overloaded')) return true;

  // Check if message is a serialized JSON error object
  if (msg.startsWith('{') || msg.includes('{"error":')) {
    try {
      // Extract JSON part if mixed with text
      const jsonStr = msg.substring(msg.indexOf('{'));
      const parsed = JSON.parse(jsonStr);
      if (parsed?.error?.code === 503 || parsed?.error?.status === 'UNAVAILABLE') return true;
    } catch (e) {
      // ignore parsing error
    }
  }
  
  return false;
};

// Retry helper for 503 errors
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries = 5, // Increased retries
  delay = 2000, // Increased initial delay
  factor = 2
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0 && isOverloaded(error)) {
      console.warn(`Model overloaded. Retrying in ${delay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return retryWithBackoff(fn, retries - 1, delay * factor, factor);
    }
    throw error;
  }
}

// 1. Suggest Soft Skills based on Career Goal
export const suggestSoftSkills = async (careerGoal: string): Promise<string[]> => {
  try {
    return await retryWithBackoff(async () => {
      const ai = getClient();
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `I am a student aiming for a career as: "${careerGoal}" in the Hospitality & Tourism sector. 
        List 5 specific, high-value soft skills required for this role that go beyond basic generic skills. 
        Return a JSON object with a field "skills" containing the array of strings.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              skills: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          }
        }
      });

      try {
        const json = JSON.parse(cleanJson(response.text));
        return Array.isArray(json.skills) ? json.skills : [];
      } catch (e) {
        console.warn("JSON Parse error in suggestSoftSkills", e);
        return [];
      }
    });
  } catch (e) {
    console.error("Failed to fetch soft skills after retries:", e);
    // Fallback if AI fails completely to prevent app blockage
    return [
      "Customer Service Excellence",
      "Cultural Awareness",
      "Operational Flexibility",
      "Problem Solving",
      "Professional Communication"
    ];
  }
};

// 2. Brainstorm SWOT based on partial inputs
export const brainstormSwot = async (profile: Profile, softSkills: SoftSkill[], jisc: JiscScores): Promise<SwotData> => {
  return retryWithBackoff(async () => {
    const ai = getClient();

    const prompt = `
      User Profile:
      - Goal: ${profile.careerGoal}
      - MBTI: ${profile.mbti}
      - Leadership: ${profile.leadershipStyle}
      
      Top Soft Skills: ${softSkills.filter(s => s.rating > 7).map(s => s.name).join(', ')}
      Weak Soft Skills: ${softSkills.filter(s => s.rating < 5).map(s => s.name).join(', ')}
      
      Digital Audit (1-10):
      - ICT Proficiency: ${jisc.ictProficiency}
      - Digital Identity: ${jisc.digitalIdentity}

      Generate a SWOT analysis for this person in the context of Hospitality/Tourism career development.
      Return JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            threats: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        }
      }
    });

    try {
      const json = JSON.parse(cleanJson(response.text));
      return {
        strengths: Array.isArray(json.strengths) ? json.strengths : [],
        weaknesses: Array.isArray(json.weaknesses) ? json.weaknesses : [],
        opportunities: Array.isArray(json.opportunities) ? json.opportunities : [],
        threats: Array.isArray(json.threats) ? json.threats : []
      };
    } catch (e) {
      console.warn("JSON Parse error in brainstormSwot", e);
      return { strengths: [], weaknesses: [], opportunities: [], threats: [] };
    }
  });
};

// 3. Generate Analysis & Suggestions
export const generatePdpAnalysis = async (
  profile: Profile,
  jisc: JiscScores,
  softSkills: SoftSkill[],
  swot: SwotData
): Promise<PdpAnalysis> => {
  return retryWithBackoff(async () => {
    const ai = getClient();

    const prompt = `
      Act as a Career Consultant for Hospitality & Tourism.
      Analyze the user's profile and provide a summary Moodboard content and 3 suggested PDP objectives.

      **USER DATA**:
      Name: ${profile.name}
      Role: ${profile.careerGoal}
      MBTI: ${profile.mbti}
      Leadership: ${profile.leadershipStyle}

      **STRENGTHS**: ${swot.strengths.join(', ')}
      **WEAKNESSES**: ${swot.weaknesses.join(', ')}

      **TASK**:
      1. Vision Statement (Inspiring, 1 sentence).
      2. Top 3 Strengths to leverage (Combine SWOT/Skills).
      3. Top 3 Areas for improvement (Combine SWOT/Skills).
      4. Suggest 3 Example PDP Objectives in the specific format provided.

      Format the objectives for a table with:
      - Objective: What they need to do.
      - SkillType: "Digital Skill", "Non-Digital / Soft Skill", or "Mixed".
      - Activities: Training, reading, mentoring, etc.
      - SuccessCriteria: How to measure it.
      - TargetDate: A realistic timeframe string (e.g. "Dec 2024").
    `;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        visionStatement: { type: Type.STRING },
        topStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        growthAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestedEntries: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              objective: { type: Type.STRING },
              skillType: { type: Type.STRING },
              activities: { type: Type.STRING },
              successCriteria: { type: Type.STRING },
              targetDate: { type: Type.STRING },
            }
          }
        }
      }
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    try {
      const json = JSON.parse(cleanJson(response.text));

      return {
        visionStatement: json.visionStatement || "Your Future Career",
        executiveSummary: "",
        topStrengths: Array.isArray(json.topStrengths) ? json.topStrengths : [],
        growthAreas: Array.isArray(json.growthAreas) ? json.growthAreas : [],
        suggestedEntries: Array.isArray(json.suggestedEntries) ? json.suggestedEntries : []
      };
    } catch (e) {
      console.warn("JSON Parse error in generatePdpAnalysis", e);
      throw new Error("Failed to parse AI response.");
    }
  });
};
