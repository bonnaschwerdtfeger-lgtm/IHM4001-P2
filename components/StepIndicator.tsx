import React from 'react';

interface Props {
  currentStep: number;
  totalSteps: number;
  titles: string[];
}

const StepIndicator: React.FC<Props> = ({ currentStep, totalSteps, titles }) => {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between mb-2">
        {titles.map((title, idx) => {
          const isActive = idx === currentStep;
          const isCompleted = idx < currentStep;
          
          return (
            <div key={idx} className={`hidden md:block text-sm font-medium ${isActive ? 'text-arden-navy' : isCompleted ? 'text-arden-teal' : 'text-gray-300'}`}>
              {title}
            </div>
          );
        })}
      </div>
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-full bg-arden-teal transition-all duration-500 ease-out"
          style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
        />
      </div>
      <div className="mt-2 md:hidden text-center text-sm font-medium text-arden-navy">
        Step {currentStep + 1}: {titles[currentStep]}
      </div>
    </div>
  );
};

export default StepIndicator;
