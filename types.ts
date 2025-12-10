
export interface Profile {
  name: string;
  careerGoal: string;
  mbti: string;
  leadershipStyle: string;
  motivation: string;
}

export interface JiscScores {
  ictProficiency: number;
  informationData: number;
  creationInnovation: number;
  communication: number;
  learningDevelopment: number;
  digitalIdentity: number;
}

export interface SoftSkill {
  id: string;
  name: string;
  rating: number; // 1-10
  isAiSuggested?: boolean;
}

export interface SwotData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface PdpEntry {
  id: string;
  objective: string;
  skillType: string; // Digital, Non-Digital, Mixed
  activities: string;
  successCriteria: string;
  targetDate: string;
}

// Gemini Response Types
export interface PdpAnalysis {
  visionStatement: string;
  executiveSummary: string;
  topStrengths: string[];
  growthAreas: string[];
  suggestedEntries: PdpEntry[]; // Initial AI suggestions for the table
}

export interface SurveyData {
  q1_easyStart: number; // 1-5
  q2_clearExplanation: boolean | null;
  q3_personalized: boolean | null;
  q4_usefulSkills: number; // 1-5
  q5_helpfulSwot: boolean | null;
  q6_clearGoals: boolean | null;
  q7_easyProgress: number; // 1-5
  q8_motivated: string;
  q9_aiFeedbackHelpful: boolean | null;
  q10_deviceEasy: boolean | null;
  q11_designHelpful: number; // 1-5
  q12_recommend: string;
  q13_feedback: string;
}
