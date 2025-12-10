
import React, { useState } from 'react';
import { SoftSkill } from '../types';
import { suggestSoftSkills } from '../services/geminiService';
import { Sparkles, Plus, Trash2, Users } from 'lucide-react';

interface Props {
  skills: SoftSkill[];
  setSkills: React.Dispatch<React.SetStateAction<SoftSkill[]>>;
  careerGoal: string;
}

const SoftSkills: React.FC<Props> = ({ skills, setSkills, careerGoal }) => {
  const [loading, setLoading] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');

  const handleRatingChange = (id: string, newRating: number) => {
    setSkills(prev => prev.map(s => s.id === id ? { ...s, rating: newRating } : s));
  };

  const handleDelete = (id: string) => {
    setSkills(prev => prev.filter(s => s.id !== id));
  };

  const handleAddCustom = () => {
    if (!newSkillName.trim()) return;
    setSkills(prev => [...prev, { id: Date.now().toString(), name: newSkillName, rating: 5 }]);
    setNewSkillName('');
  };

  const handleAiSuggest = async () => {
    if (!careerGoal) {
      alert("Please enter a career goal in the Profile section first.");
      return;
    }
    setLoading(true);
    try {
      const suggestions = await suggestSoftSkills(careerGoal);
      const newSkills: SoftSkill[] = suggestions.map((name, idx) => ({
        id: `ai-${Date.now()}-${idx}`,
        name,
        rating: 5,
        isAiSuggested: true
      }));
      
      // Merge unique names only
      setSkills(prev => {
        const existingNames = new Set(prev.map(s => s.name.toLowerCase()));
        const uniqueNew = newSkills.filter(s => !existingNames.has(s.name.toLowerCase()));
        return [...prev, ...uniqueNew];
      });
    } catch (e: any) {
      console.error(e);
      alert(`Failed to fetch suggestions. Error: ${e.message || e}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-arden-yellow animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-arden-navy flex items-center">
            <Users className="mr-2 text-arden-yellow" /> Soft Skills Audit
          </h2>
          <p className="text-gray-500 text-sm mt-1">Rate your effectiveness in managing self and others.</p>
        </div>
        <button
          onClick={handleAiSuggest}
          disabled={loading}
          className="mt-4 md:mt-0 flex items-center bg-gradient-to-r from-arden-navy to-blue-800 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
        >
          {loading ? (
            <span className="animate-pulse">Thinking...</span>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2 text-arden-yellow" />
              Suggest Skills for "{careerGoal || 'My Role'}"
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map((skill) => (
          <div key={skill.id} className={`p-4 rounded-lg border ${skill.isAiSuggested ? 'border-arden-yellow/50 bg-yellow-50/30' : 'border-gray-200 bg-white'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-arden-navy">{skill.name}</span>
              <div className="flex items-center space-x-2">
                 <span className={`text-xs font-bold px-2 py-0.5 rounded ${skill.rating >= 8 ? 'bg-green-100 text-green-700' : skill.rating <= 4 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                   {skill.rating}/10
                 </span>
                 <button onClick={() => handleDelete(skill.id)} className="text-gray-400 hover:text-red-500">
                   <Trash2 className="w-4 h-4" />
                 </button>
              </div>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-arden-yellow"
              value={skill.rating}
              onChange={(e) => handleRatingChange(skill.id, parseInt(e.target.value))}
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1 uppercase tracking-wider">
              <span>Novice</span>
              <span>Expert</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-2">
        <input 
          type="text" 
          value={newSkillName}
          onChange={(e) => setNewSkillName(e.target.value)}
          placeholder="Add a custom skill..."
          className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-arden-teal outline-none"
          onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
        />
        <button 
          onClick={handleAddCustom}
          className="bg-gray-100 text-arden-navy px-4 py-2 rounded-lg hover:bg-gray-200 font-medium flex items-center"
        >
          <Plus className="w-4 h-4 mr-1" /> Add
        </button>
      </div>
    </div>
  );
};

export default SoftSkills;
