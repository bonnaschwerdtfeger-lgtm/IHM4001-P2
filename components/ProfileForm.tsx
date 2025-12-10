import React from 'react';
import { Profile } from '../types';
import { MBTI_TYPES, LEADERSHIP_STYLES } from '../constants';
import { User, Briefcase, Heart, Brain } from 'lucide-react';

interface Props {
  data: Profile;
  update: (data: Partial<Profile>) => void;
}

const ProfileForm: React.FC<Props> = ({ data, update }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-arden-navy">
        <h2 className="text-2xl font-serif font-bold text-arden-navy mb-4 flex items-center">
          <User className="mr-2 text-arden-teal" /> Who are you?
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
            <input 
              type="text" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-arden-teal focus:border-transparent outline-none"
              placeholder="e.g. Jane Doe"
              value={data.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Career Ambition (Hospitality/Tourism)</label>
            <input 
              type="text" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-arden-teal outline-none"
              placeholder="e.g. Hotel General Manager, Event Planner, Sustainable Tourism Consultant"
              value={data.careerGoal}
              onChange={(e) => update({ careerGoal: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-arden-yellow">
          <h3 className="text-lg font-bold text-arden-navy mb-4 flex items-center">
            <Brain className="mr-2 text-arden-yellow" /> Personality (MBTI)
          </h3>
          <select 
            className="w-full p-3 bg-arden-bluegrey border-none rounded-lg font-medium text-arden-navy focus:ring-2 focus:ring-arden-yellow cursor-pointer"
            value={data.mbti}
            onChange={(e) => update({ mbti: e.target.value })}
          >
            <option value="">Select MBTI Type</option>
            {MBTI_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <p className="text-xs text-gray-500 mt-2">
            Don't know your type? <a href="https://www.16personalities.com/" target="_blank" rel="noreferrer" className="text-arden-teal hover:underline">Take the test</a>
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-arden-teal">
          <h3 className="text-lg font-bold text-arden-navy mb-4 flex items-center">
            <Briefcase className="mr-2 text-arden-teal" /> Leadership Style
          </h3>
          <select 
            className="w-full p-3 bg-arden-bluegrey border-none rounded-lg font-medium text-arden-navy focus:ring-2 focus:ring-arden-teal cursor-pointer"
            value={data.leadershipStyle}
            onChange={(e) => update({ leadershipStyle: e.target.value })}
          >
            <option value="">Select Leadership Style</option>
            {LEADERSHIP_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <p className="text-xs text-gray-500 mt-2">
            Based on MindTools framework.
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-bold text-arden-navy mb-3 flex items-center">
          <Heart className="mr-2 text-red-400" /> What drives you?
        </h3>
        <textarea 
          className="w-full p-3 border border-gray-300 rounded-lg h-24 focus:ring-2 focus:ring-arden-navy outline-none resize-none"
          placeholder="Why do you want to succeed in this industry?"
          value={data.motivation}
          onChange={(e) => update({ motivation: e.target.value })}
        />
      </div>
    </div>
  );
};

export default ProfileForm;
