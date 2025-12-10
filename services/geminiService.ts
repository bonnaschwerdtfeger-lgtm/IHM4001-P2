import { GoogleGenAI, Schema, Type } from "@google/genai";
import { JiscScores, SoftSkill, SwotData, Profile, PdpAnalysis } from "../types";
import { SKILL_TYPES } from "../constants";

const getClient = () => {
  let apiKey = '';
  try {
    // Safely check for process.env to avoid ReferenceError in some browser runtimes
    if (typeof process !== 'undefined' && process.env) {
      apiKey = process.env.API_KEY || '';
    }
  } catch (e) {
    console.warn("Could not access process.env");
  }

  if (!apiKey) {
    // We throw here so the catch blocks in the exported functions trigger the fallback data
    throw new Error("API_KEY is missing or invalid.");
  }
  return new GoogleGenAI({ apiKey });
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
  retries = 3,
  delay = 2000, 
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
        List 5 specific, high-value soft skills required for this role. 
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
        return [];
      }
    });
  } catch (e) {
    console.error("Soft Skills Fallback triggered:", e);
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
  try {
    return await retryWithBackoff(async () => {
      const ai = getClient();

      const prompt = `
        User Profile:
        - Goal: ${profile.careerGoal}
        - MBTI: ${profile.mbti}
        
        Generate a SWOT analysis for this person in Hospitality/Tourism. Return JSON.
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

      const json = JSON.parse(cleanJson(response.text));
      return {
        strengths: Array.isArray(json.strengths) ? json.strengths : [],
        weaknesses: Array.isArray(json.weaknesses) ? json.weaknesses : [],
        opportunities: Array.isArray(json.opportunities) ? json.opportunities : [],
        threats: Array.isArray(json.threats) ? json.threats : []
      };
    });
  } catch (e) {
    console.error("SWOT Brainstorm Fallback triggered:", e);
    // Return safe fallback data so the user can continue
    return {
      strengths: ["Passion for Hospitality", "Determination"],
      weaknesses: ["Need to identify specific gaps"],
      opportunities: ["Networking Events", "Further Training"],
      threats: ["Competitive Job Market"]
    };
  }
};

// 3. Generate Analysis & Suggestions
export const generatePdpAnalysis = async (
  profile: Profile,
  jisc: JiscScores,
  softSkills: SoftSkill[],
  swot: SwotData
): Promise<PdpAnalysis> => {
  try {
    return await retryWithBackoff(async () => {
      const ai = getClient();

      const prompt = `
        Act as a Career Consultant for Hospitality & Tourism.
        User Role: ${profile.careerGoal}
        Name: ${profile.name}

        Provide:
        1. Vision Statement (1 sentence).
        2. Top 3 Strengths.
        3. Top 3 Growth Areas.
        4. 2 Example PDP Objectives formatted for a table.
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

      const json = JSON.parse(cleanJson(response.text));

      return {
        visionStatement: json.visionStatement || `Becoming a successful ${profile.careerGoal}`,
        executiveSummary: "",
        topStrengths: Array.isArray(json.topStrengths) ? json.topStrengths : ["Adaptability", "Motivation"],
        growthAreas: Array.isArray(json.growthAreas) ? json.growthAreas : ["Technical Skills", "Industry Experience"],
        suggestedEntries: Array.isArray(json.suggestedEntries) ? json.suggestedEntries : []
      };
    });
  } catch (e) {
    console.error("PDP Analysis Fallback triggered:", e);
    // Return safe fallback data so the user can continue
    return {
      visionStatement: `To become a leading professional in ${profile.careerGoal || 'the industry'}`,
      executiveSummary: "",
      topStrengths: ["Ambition", "Willingness to learn", "Resilience"],
      growthAreas: ["Digital tool proficiency", "Advanced management techniques", "Strategic planning"],
      suggestedEntries: [
        {
          id: Date.now().toString(),
          objective: "Improve Digital Proficiency",
          skillType: SKILL_TYPES[0], // Digital
          activities: "Complete an online Excel or Data management course",
          successCriteria: "Certificate of completion",
          targetDate: "Next 3 Months"
        },
        {
          id: (Date.now() + 1).toString(),
          objective: "Enhance Leadership Skills",
          skillType: SKILL_TYPES[1], // Soft Skill
          activities: "Mentor a junior team member or lead a small project",
          successCriteria: "Positive feedback from team",
          targetDate: "Next 6 Months"
        }
      ]
    };
  }
};