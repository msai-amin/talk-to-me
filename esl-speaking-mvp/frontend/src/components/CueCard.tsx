import React from 'react';
import { FileText } from 'lucide-react';

interface CueCardProps {
  cue: {
    id: string;
    title: string;
    bullets: string[];
  };
  isSelected?: boolean;
  onClick?: () => void;
}

const CueCard: React.FC<CueCardProps> = ({ cue, isSelected = false, onClick }) => {
  const cardClasses = `
    card cursor-pointer transition-all duration-200 hover:shadow-md
    ${isSelected 
      ? 'ring-2 ring-primary-500 bg-primary-50 border-primary-200' 
      : 'hover:border-gray-300'
    }
  `;

  return (
    <div className={cardClasses} onClick={onClick}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <FileText className={`w-6 h-6 ${isSelected ? 'text-primary-600' : 'text-gray-400'}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className={`text-lg font-semibold mb-3 ${isSelected ? 'text-primary-900' : 'text-gray-900'}`}>
            {cue.title}
          </h3>
          
          <div className="space-y-2">
            {cue.bullets.map((bullet, index) => (
              <div key={index} className="flex items-start space-x-2">
                <span className="flex-shrink-0 w-2 h-2 bg-gray-400 rounded-full mt-2"></span>
                <p className={`text-sm ${isSelected ? 'text-primary-800' : 'text-gray-600'}`}>
                  {bullet}
                </p>
              </div>
            ))}
          </div>
        </div>
        
        {isSelected && (
          <div className="flex-shrink-0">
            <div className="w-3 h-3 bg-primary-500 rounded-full"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CueCard;
