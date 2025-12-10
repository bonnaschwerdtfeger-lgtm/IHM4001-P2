import React from 'react';
import { JiscScores } from '../types';
import { JISC_CATEGORIES } from '../constants';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Laptop, Info } from 'lucide-react';

interface Props {
  scores: JiscScores;
  update: (key: keyof JiscScores, value: number) => void;
}

const DigitalAudit: React.FC<Props> = ({ scores, update }) => {
  const chartData = JISC_CATEGORIES.map(cat => ({
    subject: cat.label.split(' ')[0], // Short name for chart
    A: scores[cat.key as keyof JiscScores],
    fullMark: 10,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fadeIn">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-arden-teal">
          <h2 className="text-2xl font-serif font-bold text-arden-navy mb-2 flex items-center">
            <Laptop className="mr-2 text-arden-teal" /> JISC Digital Audit
          </h2>
          <p className="text-gray-600 text-sm mb-6">
            Rate your capability from 1 (Novice) to 10 (Expert).
          </p>

          <div className="space-y-6">
            {JISC_CATEGORIES.map((cat) => (
              <div key={cat.key} className="bg-arden-bluegrey/30 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <label className="font-semibold text-arden-navy text-sm">{cat.label}</label>
                  <span className="bg-arden-navy text-white text-xs px-2 py-1 rounded font-bold">
                    {scores[cat.key as keyof JiscScores]} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-arden-teal"
                  value={scores[cat.key as keyof JiscScores]}
                  onChange={(e) => update(cat.key as keyof JiscScores, parseInt(e.target.value))}
                />
                <div className="flex items-start mt-2 text-xs text-gray-500">
                  <Info className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                  {cat.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Visualization Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm flex flex-col items-center justify-center min-h-[400px]">
        <h3 className="text-lg font-bold text-arden-navy mb-4">Your Digital Footprint</h3>
        <div className="w-full h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#4D5156', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
              <Radar
                name="Score"
                dataKey="A"
                stroke="#4ABfac"
                strokeWidth={3}
                fill="#4ABfac"
                fillOpacity={0.4}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-center text-sm text-gray-500 mt-4 px-8">
          A balanced shape indicates a well-rounded digital skillset. Spikes indicate strengths, while dips represent areas for development in your PDP.
        </p>
      </div>
    </div>
  );
};

export default DigitalAudit;
