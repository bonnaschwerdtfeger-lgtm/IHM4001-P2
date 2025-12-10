
import React, { useState } from 'react';
import { Profile, JiscScores, SoftSkill, SwotData, PdpAnalysis, PdpEntry, SurveyData } from './types';
import { INITIAL_SOFT_SKILLS } from './constants';
import { generatePdpAnalysis } from './services/geminiService';
import StepIndicator from './components/StepIndicator';
import ProfileForm from './components/ProfileForm';
import DigitalAudit from './components/DigitalAudit';
import SoftSkills from './components/SoftSkills';
import SwotAnalysis from './components/SwotAnalysis';
import PdpView from './components/PdpView';
import SurveyForm from './components/SurveyForm';
import { ChevronRight, ChevronLeft, Loader2, Sparkles, Download } from 'lucide-react';

const STEPS = ["Profile", "Digital Audit", "Soft Skills", "SWOT", "Career Plan", "Feedback"];

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // State
  const [profile, setProfile] = useState<Profile>({
    name: '', careerGoal: '', mbti: '', leadershipStyle: '', motivation: ''
  });
  
  const [jisc, setJisc] = useState<JiscScores>({
    ictProficiency: 5, informationData: 5, creationInnovation: 5,
    communication: 5, learningDevelopment: 5, digitalIdentity: 5
  });

  const [softSkills, setSoftSkills] = useState<SoftSkill[]>(
    INITIAL_SOFT_SKILLS.map((name, i) => ({ id: i.toString(), name, rating: 5 }))
  );

  const [swot, setSwot] = useState<SwotData>({
    strengths: [], weaknesses: [], opportunities: [], threats: []
  });

  // PDP Analysis
  const [pdpAnalysis, setPdpAnalysis] = useState<PdpAnalysis | null>(null);
  const [pdpEntries, setPdpEntries] = useState<PdpEntry[]>([]);

  // Survey Data
  const [surveyData, setSurveyData] = useState<SurveyData>({
    q1_easyStart: 3, q2_clearExplanation: null, q3_personalized: null,
    q4_usefulSkills: 3, q5_helpfulSwot: null, q6_clearGoals: null,
    q7_easyProgress: 3, q8_motivated: '', q9_aiFeedbackHelpful: null,
    q10_deviceEasy: null, q11_designHelpful: 3, q12_recommend: '', q13_feedback: ''
  });

  // Handlers
  const handleNext = async () => {
    // If going from SWOT (Step 3) to PDP (Step 4)
    if (currentStep === 3) {
      setIsGenerating(true);
      try {
        const result = await generatePdpAnalysis(profile, jisc, softSkills, swot);
        setPdpAnalysis(result);
        
        // Initialize table with AI suggestions if table is empty
        if (pdpEntries.length === 0) {
           setPdpEntries(result.suggestedEntries || []);
        }
        
        setCurrentStep(prev => prev + 1);
      } catch (error) {
        console.error("Analysis failed", error);
        alert("Failed to analyze profile. Please ensure API Key is set and try again.");
      } finally {
        setIsGenerating(false);
      }
    } 
    // If on PDP (Step 4), rely on inner component to validate and trigger next
    else if (currentStep === 4) {
      setCurrentStep(prev => prev + 1);
    }
    // Normal steps
    else {
      setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
    }
  };

  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const handleDownload = () => {
    // Construct HTML content for the Word document
    const content = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>PDP Report</title>
        <style>
          body { font-family: 'Calibri', sans-serif; font-size: 11pt; }
          h1 { color: #003359; font-size: 18pt; margin-bottom: 5px; }
          h2 { color: #4ABfac; font-size: 14pt; margin-top: 20px; border-bottom: 2px solid #003359; padding-bottom: 5px; }
          h3 { color: #FDB714; font-size: 12pt; margin-top: 15px; }
          .section { margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { background-color: #003359; color: white; padding: 8px; text-align: left; }
          td { border: 1px solid #ddd; padding: 8px; vertical-align: top; }
          .highlight { color: #003359; font-weight: bold; }
          .swot-box { border: 1px solid #ccc; padding: 10px; background: #f9f9f9; }
        </style>
      </head>
      <body>
        <h1>Hospitour Career Consultant Report</h1>
        <p><strong>Generated for:</strong> ${profile.name}</p>
        <p><strong>Career Goal:</strong> ${profile.careerGoal}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>

        <div class="section">
          <h2>1. Professional Profile</h2>
          <p><span class="highlight">MBTI:</span> ${profile.mbti}</p>
          <p><span class="highlight">Leadership Style:</span> ${profile.leadershipStyle}</p>
          <p><span class="highlight">Motivation:</span> ${profile.motivation}</p>
        </div>

        <div class="section">
          <h2>2. Career Vision</h2>
          <p><em>"${pdpAnalysis?.visionStatement}"</em></p>
        </div>

        <div class="section">
          <h2>3. Skills Audit</h2>
          <h3>Digital Capabilities (JISC)</h3>
          <ul>
            ${Object.entries(jisc).map(([k, v]) => `<li>${k.replace(/([A-Z])/g, ' $1').trim()}: ${v}/10</li>`).join('')}
          </ul>
          <h3>Soft Skills</h3>
          <ul>
            ${softSkills.map(s => `<li>${s.name}: ${s.rating}/10</li>`).join('')}
          </ul>
        </div>

        <div class="section">
          <h2>4. SWOT Analysis</h2>
          <table style="width:100%">
            <tr>
              <td style="width:50%"><strong>Strengths</strong><br/>${swot.strengths.join('<br/>')}</td>
              <td style="width:50%"><strong>Weaknesses</strong><br/>${swot.weaknesses.join('<br/>')}</td>
            </tr>
            <tr>
              <td style="width:50%"><strong>Opportunities</strong><br/>${swot.opportunities.join('<br/>')}</td>
              <td style="width:50%"><strong>Threats</strong><br/>${swot.threats.join('<br/>')}</td>
            </tr>
          </table>
        </div>

        <div class="section">
          <h2>5. Personal Development Plan</h2>
          <table>
            <thead>
              <tr>
                <th>Objective</th>
                <th>Type</th>
                <th>Activities</th>
                <th>Success Criteria</th>
                <th>Target Date</th>
              </tr>
            </thead>
            <tbody>
              ${pdpEntries.map(e => `
                <tr>
                  <td>${e.objective}</td>
                  <td>${e.skillType}</td>
                  <td>${e.activities}</td>
                  <td>${e.successCriteria}</td>
                  <td>${e.targetDate}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="section">
          <h2>6. User Feedback Survey</h2>
          <table>
            <tr><td>1. Easy to Start?</td><td>${surveyData.q1_easyStart}/5</td></tr>
            <tr><td>2. Clear Explanation?</td><td>${surveyData.q2_clearExplanation ? 'Yes' : 'No'}</td></tr>
            <tr><td>3. Personalized?</td><td>${surveyData.q3_personalized ? 'Yes' : 'No'}</td></tr>
            <tr><td>4. Useful Skills?</td><td>${surveyData.q4_usefulSkills}/5</td></tr>
            <tr><td>5. Helpful SWOT?</td><td>${surveyData.q5_helpfulSwot ? 'Yes' : 'No'}</td></tr>
            <tr><td>6. Clear Goals?</td><td>${surveyData.q6_clearGoals ? 'Yes' : 'No'}</td></tr>
            <tr><td>7. Easy Progress?</td><td>${surveyData.q7_easyProgress}/5</td></tr>
            <tr><td>8. Motivation Comment</td><td>${surveyData.q8_motivated}</td></tr>
            <tr><td>9. AI Feedback Helpful?</td><td>${surveyData.q9_aiFeedbackHelpful ? 'Yes' : 'No'}</td></tr>
            <tr><td>10. Device Easy?</td><td>${surveyData.q10_deviceEasy ? 'Yes' : 'No'}</td></tr>
            <tr><td>11. Design Helpful?</td><td>${surveyData.q11_designHelpful}/5</td></tr>
            <tr><td>12. Recommend?</td><td>${surveyData.q12_recommend}</td></tr>
            <tr><td>13. Feedback</td><td>${surveyData.q13_feedback}</td></tr>
          </table>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', content], {
        type: 'application/msword'
    });
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Hospitour_Plan_${profile.name.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render Logic
  const renderContent = () => {
    switch(currentStep) {
      case 0: return <ProfileForm data={profile} update={(d) => setProfile({...profile, ...d})} />;
      case 1: return <DigitalAudit scores={jisc} update={(k, v) => setJisc({...jisc, [k]: v})} />;
      case 2: return <SoftSkills skills={softSkills} setSkills={setSoftSkills} careerGoal={profile.careerGoal} />;
      case 3: return <SwotAnalysis data={swot} setData={setSwot} context={{ profile, softSkills, jisc }} />;
      case 4: return pdpAnalysis ? (
        <PdpView 
          analysis={pdpAnalysis} 
          entries={pdpEntries} 
          setEntries={setPdpEntries}
          profile={profile}
          onNext={handleNext}
        />
      ) : <div>Error loading analysis.</div>;
      case 5: return <SurveyForm data={surveyData} update={(k, v) => setSurveyData({...surveyData, [k]: v})} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-arden-bluegrey">
      <header className="bg-arden-navy shadow-md sticky top-0 z-50 print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-arden-teal rounded-lg flex items-center justify-center font-serif font-bold text-white text-xl">H</div>
            <h1 className="text-white font-serif font-bold text-xl tracking-wide">Hospitour <span className="text-arden-teal font-sans font-light">Consultant</span></h1>
          </div>
          {currentStep >= 4 && (
             <button onClick={() => setCurrentStep(0)} className="text-xs text-gray-300 hover:text-white underline">Start Over</button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {currentStep < 5 && <StepIndicator currentStep={currentStep} totalSteps={6} titles={STEPS} />}
        
        <div className="mb-8">
           {renderContent()}
        </div>

        {/* Footer Navigation - Hidden on Print, and hidden on PDP view (Step 4) because validation button is inside component */}
        {currentStep !== 4 && (
          <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 shadow-lg z-40 print:hidden">
            <div className="max-w-5xl mx-auto flex justify-between items-center">
              <button 
                onClick={handleBack} 
                disabled={currentStep === 0}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${currentStep === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-arden-navy hover:bg-gray-100'}`}
              >
                <ChevronLeft className="w-5 h-5 mr-1" /> Back
              </button>
              
              {currentStep === 5 ? (
                 <button 
                    onClick={handleDownload}
                    className="flex items-center bg-arden-teal hover:bg-teal-600 text-white px-8 py-3 rounded-lg font-bold shadow-lg transition-all transform hover:scale-105"
                 >
                    <Download className="w-5 h-5 mr-2" /> Download Complete Word Report
                 </button>
              ) : (
                <button 
                    onClick={handleNext}
                    disabled={isGenerating}
                    className="flex items-center bg-arden-navy hover:bg-blue-900 text-white px-8 py-3 rounded-lg font-bold shadow-lg transition-all transform hover:scale-105 disabled:opacity-70 disabled:cursor-wait"
                >
                    {isGenerating ? (
                    <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Analyzing Profile...
                    </>
                    ) : (
                    <>
                        {currentStep === 3 ? (
                            <>Analyze & Next <Sparkles className="w-5 h-5 ml-2 text-arden-yellow" /></>
                        ) : (
                            <>Next Step <ChevronRight className="w-5 h-5 ml-1" /></>
                        )}
                    </>
                    )}
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
