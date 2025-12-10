# Architecture Documentation

## High-Level Overview
The application is a **Client-Side Single Page Application (SPA)** built with React. It follows a wizard-like linear flow where state is accumulated through multiple steps and finally processed by the Gemini AI API to generate strategic insights.

## Directory Structure
```
/
├── components/         # UI Components
│   ├── Assessment*.tsx # Step-specific forms (Digital, Soft Skills, SWOT)
│   ├── PdpView.tsx     # Moodboard & Interactive Table
│   ├── ProfileForm.tsx # Initial user data capture
│   ├── SurveyForm.tsx  # User feedback collection
│   └── StepIndicator.tsx # Progress navigation
├── services/
│   └── geminiService.ts # API interactions with Google GenAI
├── docs/               # Project Documentation
├── App.tsx             # Main Controller & State Manager
├── types.ts            # TypeScript interfaces
├── constants.ts        # Static data (MBTI types, Leadership styles)
└── index.html          # Entry point (Tailwind config, Fonts)
```

## State Management
The application uses **Local Component State** lifted up to `App.tsx` to manage the session data. There is no global state library (Redux/Zustand) as the scope is contained within a single user session.

### Core State Objects (`App.tsx`)
1.  **`profile`**: User identity, goal, MBTI, motivation.
2.  **`jisc`**: Scores for JISC digital framework categories.
3.  **`softSkills`**: Array of skills with ratings (1-10).
4.  **`swot`**: Arrays for Strengths, Weaknesses, Opportunities, Threats.
5.  **`pdpAnalysis`**: AI-generated Vision Statement and summary lists.
6.  **`pdpEntries`**: Array of PDP objectives (User editable).
7.  **`surveyData`**: Responses to the feedback questionnaire.

## Data Flow
1.  **Input Phase**: User moves through steps (`profile` -> `digital` -> `softskills` -> `swot`). Data is aggregated in the parent `App` state.
2.  **AI Enrichment (Intermediate)**:
    *   *Soft Skills Step*: `suggestSoftSkills` calls Gemini to fetch role-specific skills based on `careerGoal`.
    *   *SWOT Step*: `brainstormSwot` analyzes current inputs (Profile + Skills) to suggest SWOT points.
3.  **Generation Phase**:
    *   Transitioning from SWOT to Career Plan triggers `generatePdpAnalysis`.
    *   All accumulated state is passed to Gemini.
    *   Gemini returns a JSON object containing the Vision Statement, key strengths/weaknesses, and *suggested* PDP table entries.
4.  **Refinement Phase**:
    *   The user interacts with `PdpView.tsx` to add, edit, or delete rows in the PDP table.
5.  **Export Phase**:
    *   The `handleDownload` function in `App.tsx` compiles all state into an HTML string.
    *   This string is converted to a Blob with `application/msword` MIME type to trigger a `.doc` file download.

## AI Integration (`services/geminiService.ts`)
We use the **Google GenAI SDK** with the `gemini-2.5-flash` model for low latency and high JSON reliability.

*   **Structured Output**: We heavily utilize `responseSchema` and `responseMimeType: "application/json"` to ensure the AI returns data that maps directly to TypeScript interfaces (`PdpAnalysis`, `PdpEntry`).
*   **Prompt Engineering**: Prompts are designed to act as a "Consultant," taking raw audit data and synthesizing it into strategic advice.

## Styling Architecture
*   **Tailwind CSS**: Utility-first styling.
*   **Configuration**: The `tailwind.config` in `index.html` extends the theme with specific brand colors (`arden-navy`, `arden-teal`, etc.) and font families to ensure consistency without hardcoding hex values in components.
*   **Responsiveness**: The app is designed to work on Mobile (stacked views) and Desktop (tables/grids).