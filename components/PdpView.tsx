
import React from 'react';
import { PdpAnalysis, PdpEntry, Profile } from '../types';
import { SKILL_TYPES } from '../constants';
import { Target, TrendingUp, ShieldAlert, Plus, Trash2, Map, User, Briefcase, ArrowRight } from 'lucide-react';

interface Props {
  analysis: PdpAnalysis;
  entries: PdpEntry[];
  setEntries: React.Dispatch<React.SetStateAction<PdpEntry[]>>;
  profile: Profile;
  onNext: () => void;
}

const PdpView: React.FC<Props> = ({ analysis, entries, setEntries, profile, onNext }) => {

  const handleAddRow = () => {
    const newRow: PdpEntry = {
      id: Date.now().toString(),
      objective: '',
      skillType: SKILL_TYPES[0],
      activities: '',
      successCriteria: '',
      targetDate: ''
    };
    setEntries([...entries, newRow]);
  };

  const handleDeleteRow = (id: string) => {
    if (confirm("Are you sure you want to delete this objective?")) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  const updateEntry = (id: string, field: keyof PdpEntry, value: string) => {
    setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-20 print:pb-0">
      
      {/* --- MOODBOARD SECTION --- */}
      <div className="space-y-6">
        <h2 className="text-2xl font-serif font-bold text-arden-navy flex items-center print:hidden">
          <Map className="mr-2 text-arden-teal" /> Career Vision Board
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Vision - Spans full width */}
            <div className="md:col-span-2 bg-gradient-to-br from-arden-navy to-slate-800 text-white p-8 rounded-xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-arden-teal opacity-20 rounded-full transform translate-x-10 -translate-y-10"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between">
                    <div className="md:w-3/4">
                        <h3 className="text-arden-teal text-sm font-bold uppercase tracking-widest mb-4">My North Star</h3>
                        <p className="text-2xl md:text-4xl font-serif italic leading-tight mb-6">
                            "{analysis.visionStatement}"
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                            <div className="flex items-center bg-white/10 px-3 py-1 rounded-full"><User className="w-4 h-4 mr-2"/> {profile.name}</div>
                            <div className="flex items-center bg-white/10 px-3 py-1 rounded-full"><Briefcase className="w-4 h-4 mr-2"/> {profile.careerGoal}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Card 2: Superpowers (Strengths) */}
            <div className="bg-green-50 p-6 rounded-xl shadow-sm border border-green-100">
                <h3 className="text-green-800 font-bold mb-3 flex items-center">
                    <TrendingUp className="w-4 h-4 mr-2" /> My Superpowers
                </h3>
                <ul className="space-y-2">
                    {analysis.topStrengths.map((s, i) => (
                        <li key={i} className="text-sm text-green-900 font-medium flex items-start">
                            <span className="mr-2">•</span> {s}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Card 3: Growth Zone (Weaknesses) */}
            <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-100">
                <h3 className="text-red-800 font-bold mb-3 flex items-center">
                    <ShieldAlert className="w-4 h-4 mr-2" /> Growth Zone
                </h3>
                <div className="grid grid-cols-1 gap-2">
                    {analysis.growthAreas.map((s, i) => (
                        <div key={i} className="text-sm text-red-900 font-medium flex items-start">
                            <span className="mr-2">•</span> {s}
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      <hr className="border-gray-300 my-8 print:hidden" />

      {/* --- PDP FORM SECTION --- */}
      <div>
        <div className="flex justify-between items-end mb-4">
            <div>
                <h2 className="text-2xl font-serif font-bold text-arden-navy flex items-center">
                <Target className="mr-2 text-arden-teal" /> Personal Development Plan
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                    Define SMART objectives, actions, and success criteria for your career goals.
                </p>
            </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-arden-navy text-white text-sm">
                        <th className="p-4 w-1/4 rounded-tl-xl">Development Objective</th>
                        <th className="p-4 w-1/6">Skill Type</th>
                        <th className="p-4 w-1/4">Activities & Resources</th>
                        <th className="p-4 w-1/6">Success Criteria</th>
                        <th className="p-4 w-1/6">Target Date</th>
                        <th className="p-4 rounded-tr-xl"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {entries.map((entry) => (
                        <tr key={entry.id} className="hover:bg-gray-50 align-top group">
                            <td className="p-3">
                                <textarea 
                                    className="w-full p-2 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-arden-teal outline-none resize-none bg-transparent focus:bg-white h-24"
                                    placeholder="What skills-related objective?"
                                    value={entry.objective}
                                    onChange={(e) => updateEntry(entry.id, 'objective', e.target.value)}
                                />
                            </td>
                            <td className="p-3">
                                <select 
                                    className="w-full p-2 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-arden-teal outline-none bg-transparent focus:bg-white"
                                    value={entry.skillType}
                                    onChange={(e) => updateEntry(entry.id, 'skillType', e.target.value)}
                                >
                                    {SKILL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </td>
                            <td className="p-3">
                                <textarea 
                                    className="w-full p-2 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-arden-teal outline-none resize-none bg-transparent focus:bg-white h-24"
                                    placeholder="Activities & Support needed..."
                                    value={entry.activities}
                                    onChange={(e) => updateEntry(entry.id, 'activities', e.target.value)}
                                />
                            </td>
                            <td className="p-3">
                                <textarea 
                                    className="w-full p-2 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-arden-teal outline-none resize-none bg-transparent focus:bg-white h-24"
                                    placeholder="How will you measure success?"
                                    value={entry.successCriteria}
                                    onChange={(e) => updateEntry(entry.id, 'successCriteria', e.target.value)}
                                />
                            </td>
                            <td className="p-3">
                                <input 
                                    type="text"
                                    className="w-full p-2 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-arden-teal outline-none bg-transparent focus:bg-white"
                                    placeholder="e.g. Dec 2024"
                                    value={entry.targetDate}
                                    onChange={(e) => updateEntry(entry.id, 'targetDate', e.target.value)}
                                />
                            </td>
                            <td className="p-3 text-center">
                                <button 
                                    onClick={() => handleDeleteRow(entry.id)}
                                    className="text-gray-300 hover:text-red-500 transition-colors p-2"
                                    title="Delete Row"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="p-4 bg-gray-50 border-t border-gray-200">
                <button 
                    onClick={handleAddRow}
                    className="flex items-center text-sm font-bold text-arden-navy hover:text-arden-teal"
                >
                    <Plus className="w-4 h-4 mr-1" /> Add New Objective
                </button>
            </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4 mb-8">
             {entries.map((entry) => (
                 <div key={entry.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 relative">
                     <button 
                        onClick={() => handleDeleteRow(entry.id)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                     <div className="space-y-3">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Objective</label>
                            <textarea 
                                className="w-full mt-1 p-2 text-sm border border-gray-200 rounded"
                                rows={2}
                                value={entry.objective}
                                onChange={(e) => updateEntry(entry.id, 'objective', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Type</label>
                            <select 
                                className="w-full mt-1 p-2 text-sm border border-gray-200 rounded"
                                value={entry.skillType}
                                onChange={(e) => updateEntry(entry.id, 'skillType', e.target.value)}
                            >
                                {SKILL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Activities / Resources</label>
                            <textarea 
                                className="w-full mt-1 p-2 text-sm border border-gray-200 rounded"
                                rows={3}
                                value={entry.activities}
                                onChange={(e) => updateEntry(entry.id, 'activities', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Success Criteria</label>
                            <textarea 
                                className="w-full mt-1 p-2 text-sm border border-gray-200 rounded"
                                rows={2}
                                value={entry.successCriteria}
                                onChange={(e) => updateEntry(entry.id, 'successCriteria', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Target Date</label>
                            <input 
                                type="text"
                                className="w-full mt-1 p-2 text-sm border border-gray-200 rounded"
                                value={entry.targetDate}
                                onChange={(e) => updateEntry(entry.id, 'targetDate', e.target.value)}
                            />
                        </div>
                     </div>
                 </div>
             ))}
             <button 
                onClick={handleAddRow}
                className="w-full py-3 flex justify-center items-center bg-gray-100 rounded-lg text-arden-navy font-bold hover:bg-gray-200"
            >
                <Plus className="w-4 h-4 mr-2" /> Add Objective
            </button>
        </div>

        {/* Validation & Next Action */}
        <div className="bg-arden-bluegrey p-6 rounded-xl border border-gray-200 flex justify-end">
             <button
                onClick={onNext}
                className="flex items-center px-8 py-3 bg-arden-navy text-white font-bold rounded-lg shadow-lg hover:bg-blue-900 transition-colors"
             >
                Continue to Survey <ArrowRight className="ml-2 w-5 h-5" />
             </button>
        </div>

      </div>
    </div>
  );
};

export default PdpView;
