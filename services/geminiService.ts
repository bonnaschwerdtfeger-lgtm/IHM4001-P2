
import { GoogleGenAI, Schema, Type } from "@google/genai";
import { JiscScores, SoftSkill, SwotData, Profile, PdpAnalysis } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API_KEY is missing in environment variables.");
  return new GoogleGenAI({ apiKey });
};

// 1. Suggest Soft Skills based on Career Goal
export const suggestSoftSkills = async (careerGoal: string): Promise<string[]> => {
  const ai = getClient();
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `I am a student aiming for a career as: "${careerGoal}" in the Hospitality & Tourism sector. 
    List 5 specific, high-value soft skills required for this role that go beyond basic generic skills. 
    Return ONLY a JSON array of strings.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

// 2. Brainstorm SWOT based on partial inputs
export const brainstormSwot = async (profile: Profile, softSkills: SoftSkill[], jisc: JiscScores): Promise<SwotData> => {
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

  return JSON.parse(response.text || "{}");
};

// 3. Generate Analysis & Suggestions
export const generatePdpAnalysis = async (
  profile: Profile,
  jisc: JiscScores,
  softSkills: SoftSkill[],
  swot: SwotData
): Promise<PdpAnalysis> => {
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
    2. Executive Summary (Short paragraph on their current standing).
    3. Top 3 Strengths to leverage (Combine SWOT/Skills).
    4. Top 3 Areas for improvement (Combine SWOT/Skills).
    5. Suggest 3 Example PDP Objectives in the specific format provided.

    Format the objectives for a table with:
    - Objective: What they need to do.
    - Type: "Digital Skill", "Non-Digital / Soft Skill", or "Mixed".
    - Activities: Training, reading, mentoring, etc.
    - SuccessCriteria: How to measure it.
    - TargetDate: A realistic timeframe string (e.g. "Dec 2024").
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      visionStatement: { type: Type.STRING },
      executiveSummary: { type: Type.STRING },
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

  return JSON.parse(response.text || "{}");
};
