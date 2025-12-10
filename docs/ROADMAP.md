# Project Roadmap

## Phase 1: MVP (Current Status) ✅
*   [x] Basic User Profile (MBTI, Leadership).
*   [x] JISC Digital Capability Audit with Radar Chart.
*   [x] Soft Skills Audit with dynamic AI skill generation.
*   [x] SWOT Analysis with AI brainstorming.
*   [x] Career Vision Board (Moodboard).
*   [x] Interactive PDP Builder (SMART Goals).
*   [x] Feedback Survey.
*   [x] Export to Word (.doc).

## Phase 2: Persistence & Enhanced Export
*   **Local Storage**: Save progress locally so users don't lose data on refresh.
*   **PDF Export**: Implement `html2pdf` or similar to offer a cleaner PDF download option alongside Word.
*   **Session History**: Allow users to compare current audits with previous sessions to track growth over time.

## Phase 3: Gamification
*   **Skill Badges**: Award badges for reaching "Proficient" levels (8+) in JISC or Soft Skills.
*   **Avatar Generation**: Use Gemini Image generation to create a professional avatar based on the user's description.
*   **Experience Points (XP)**: Assign XP values to completing sections to visualize progress (Level 1 -> Level 5 Career Planner).

## Phase 4: Integration & Personalization
*   **Job Market Data**: Integrate with a Jobs API to pull real-time skills requirements for the specific `careerGoal`.
*   **Learning Resources**: Instead of generic resource suggestions, link to specific courses (LinkedIn Learning, Coursera) or internal University modules.
*   **Authentication**: User accounts (Firebase/Auth0) to store long-term career development data in a database.

## Phase 5: Institutional Features
*   **Tutor View**: Dashboard for tutors to view aggregated class data (anonymized) to identify common skill gaps.
*   **Peer Review**: Mechanism for students to share their PDP with peers for feedback within the app before finalizing.
*   **Curriculum Alignment**: Map JISC scores directly to specific learning outcomes in the university module.