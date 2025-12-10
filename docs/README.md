# Hospitour Career Consultant

## Overview
**Hospitour Career Consultant** is a gamified, AI-powered web application designed to help students and professionals in the Hospitality & Tourism sector develop a comprehensive Personal Development Plan (PDP).

By triangulating data from personality assessments (MBTI), leadership styles, digital capability audits (JISC), and soft skills assessments, the app uses **Google's Gemini AI** to generate tailored strategic objectives and visualization boards.

## Key Features
*   **Profile Building**: Captures career goals, MBTI personality type, and leadership style.
*   **JISC Digital Audit**: Interactive assessment of digital capabilities with Radar Chart visualization.
*   **Soft Skills Audit**: Self-assessment of core management skills with AI-suggested role-specific skills.
*   **SWOT Analysis**: A strategic framework for analyzing Strengths, Weaknesses, Opportunities, and Threats, supported by AI brainstorming.
*   **Career Vision Board**: A visual summary of the user's "North Star" vision, strengths, and growth zones.
*   **Interactive PDP**: A dynamic table to create SMART objectives (Specific, Measurable, Achievable, Realistic, Time-bound) with AI suggestions.
*   **Feedback Survey**: Integrated user experience survey.
*   **Word Export**: Generates a downloadable `.doc` file containing the full profile, audit results, SWOT, PDP table, and survey responses.

## Tech Stack
*   **Frontend**: React (v19), TypeScript, Vite
*   **Styling**: Tailwind CSS (Custom "Arden" color palette)
*   **Icons**: Lucide React
*   **Charts**: Recharts
*   **AI Engine**: Google Gemini API (`gemini-2.5-flash`) via `@google/genai` SDK
*   **Fonts**: Inter (Sans) & Playfair Display (Serif)

## Color Palette (Arden Theme)
*   **Navy**: `#003359` (Primary Brand)
*   **Teal**: `#4ABfac` (Secondary/Highlight)
*   **Yellow**: `#FDB714` (Accents/Soft Skills)
*   **Blue Grey**: `#EAF2F5` (Backgrounds)
*   **Grey**: `#4D5156` (Text)

## Getting Started

1.  **Clone the repository**
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Set up Environment Variables**:
    Create a `.env` file and add your Gemini API Key:
    ```
    API_KEY=your_google_genai_api_key
    ```
4.  **Run the development server**:
    ```bash
    npm run dev
    ```

## Usage Flow
1.  **Profile**: Enter name, career goal, and motivation.
2.  **Digital Audit**: Rate capabilities across 6 JISC dimensions.
3.  **Soft Skills**: Rate core skills; AI suggests extra skills based on your goal.
4.  **SWOT**: Input internal/external factors; use AI to brainstorm.
5.  **Career Plan**: View the Vision Board and edit the AI-generated PDP objectives.
6.  **Feedback**: Complete the user experience survey.
7.  **Download**: Export the entire session as a Word document.