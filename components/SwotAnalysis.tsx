
import React, { useState } from 'react';
import { SwotData } from '../types';
import { brainstormSwot } from '../services/geminiService';
import { Lightbulb, RotateCcw } from 'lucide-react';

interface Props {
  data: SwotData;
  setData: React.Dispatch<React.SetStateAction<SwotData>>;
  context: any; // Passed from parent for AI usage
}

const SwotAnalysis: React.FC<Props> = ({ data, setData, context }) => {
  const [loading, setLoading] = useState(false);

  const handleBrainstorm = async () => {
    setLoading(true);
    try {
      const suggestions = await brainstormSwot(context.profile, context.softSkills, context.jisc);
      // Merge suggestions
      setData(prev => ({
        strengths: [...new Set([...prev.strengths, ...suggestions.strengths])],
        weaknesses: [...new Set([...prev.weaknesses, ...suggestions.weaknesses])],
        opportunities: [...new Set([...prev.opportunities, ...suggestions.opportunities])],
        threats: [...new Set([...prev.threats, ...suggestions.threats])],
      }));
    } catch (e: any) {
      console.error(e);
      alert(`AI Brainstorm failed. Error: ${e.message || e}`);
    } finally {
      setLoading(false);
    }
  };

  const updateList = (type: keyof SwotData, value: string) => {
    // Simple textarea handler - converting newlines to array
    setData(prev => ({ ...prev, [type]: value.split('\n') }));
  };

  const renderSection = (title: string, type: keyof SwotData, colorClass: string, bgClass: string) => (
    <div className={`${bgClass} p-4 rounded-xl border border-gray-100 h-full flex flex-col`}>
      <h3 className={`font-bold uppercase tracking-wider text-sm mb-3 ${colorClass}`}>{title}</h3>
      <textarea
        className="flex-1 w-full bg-white/50 p-3 rounded-lg text-sm text-gray-700 focus:bg-white focus:ring-1 focus:ring-arden-navy outline-none resize-none placeholder-gray-400"
        rows={6}
        placeholder={`List your ${title.toLowerCase()} here...`}
        value={data[type].join('\n')}
        onChange={(e) => updateList(type, e.target.value)}
      />
    </div>
  );

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
        <div>
          <h2 className="text-xl font-serif font-bold text-arden-navy">Strategic Analysis (SWOT)</h2>
          <p className="text-sm text-gray-500">Internal factors (S, W) and External factors (O, T)</p>
        </div>
        <button
          onClick={handleBrainstorm}
          disabled={loading}
          className="flex items-center text-sm bg-arden-yellow text-arden-navy px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
        >
          {loading ? (
             <RotateCcw className="w-4 h-4 mr-2 animate-spin" /> 
          ) : (
             <Lightbulb className="w-4 h-4 mr-2" />
          )}
          {loading ? 'Analyzing...' : 'AI Brainstorm'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[500px]">
        {renderSection("Strengths", "strengths", "text-green-700", "bg-green-50")}
        {renderSection("Weaknesses", "weaknesses", "text-red-700", "bg-red-50")}
        {renderSection("Opportunities", "opportunities", "text-blue-700", "bg-blue-50")}
        {renderSection("Threats", "threats", "text-orange-700", "bg-orange-50")}
      </div>
    </div>
  );
};

export default SwotAnalysis;
