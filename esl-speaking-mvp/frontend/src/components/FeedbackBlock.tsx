import React from 'react';
import { Lightbulb, Target, BookOpen } from 'lucide-react';

interface FeedbackBlockProps {
  feedback: string;
  scores: Record<string, number>;
}

const FeedbackBlock: React.FC<FeedbackBlockProps> = ({ feedback, scores }) => {
  // Parse feedback to extract sections
  const parseFeedback = (feedbackText: string) => {
    const lines = feedbackText.split('\n').filter(line => line.trim());
    
    let summary = '';
    let dimensionFeedback: { dimension: string; text: string }[] = [];
    let microDrills: string[] = [];
    
    let currentSection = 'summary';
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith('FC:') || trimmedLine.startsWith('LR:') || 
          trimmedLine.startsWith('GRA:') || trimmedLine.startsWith('PR:')) {
        currentSection = 'dimensions';
        const [dimension, ...textParts] = trimmedLine.split(':');
        dimensionFeedback.push({
          dimension: dimension.trim(),
          text: textParts.join(':').trim()
        });
      } else if (trimmedLine.toLowerCase().includes('micro-drills') || 
                 trimmedLine.toLowerCase().includes('drills')) {
        currentSection = 'drills';
      } else if (trimmedLine.match(/^\d+\./)) {
        currentSection = 'drills';
        microDrills.push(trimmedLine.replace(/^\d+\.\s*/, ''));
      } else if (currentSection === 'summary' && !summary) {
        summary = trimmedLine;
      }
    }
    
    return { summary, dimensionFeedback, microDrills };
  };

  const { summary, dimensionFeedback, microDrills } = parseFeedback(feedback);

  const getDimensionLabel = (dimension: string) => {
    const labels: Record<string, string> = {
      'FC': 'Fluency & Coherence',
      'LR': 'Lexical Resource',
      'GRA': 'Grammar & Accuracy',
      'PR': 'Pronunciation'
    };
    return labels[dimension] || dimension;
  };

  const getDimensionColor = (dimension: string) => {
    const colors: Record<string, string> = {
      'FC': 'bg-blue-50 text-blue-700 border-blue-200',
      'LR': 'bg-green-50 text-green-700 border-green-200',
      'GRA': 'bg-purple-50 text-purple-700 border-purple-200',
      'PR': 'bg-orange-50 text-orange-700 border-orange-200'
    };
    return colors[dimension] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  return (
    <div className="space-y-6">
      {/* Overall Summary */}
      {summary && (
        <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <Lightbulb className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Overall Assessment
              </h3>
              <p className="text-blue-800 leading-relaxed">{summary}</p>
            </div>
          </div>
        </div>
      )}

      {/* Dimension-specific Feedback */}
      {dimensionFeedback.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2 text-gray-600" />
            Detailed Feedback by Dimension
          </h3>
          
          <div className="grid gap-4 md:grid-cols-2">
            {dimensionFeedback.map((item, index) => (
              <div key={index} className={`p-4 rounded-lg border ${getDimensionColor(item.dimension)}`}>
                <h4 className="font-semibold mb-2">{getDimensionLabel(item.dimension)}</h4>
                <p className="text-sm">{item.text}</p>
                <div className="mt-2 text-xs opacity-75">
                  Score: {scores[item.dimension] || 'N/A'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Micro-drills */}
      {microDrills.length > 0 && (
        <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center">
            <BookOpen className="w-5 h-5 mr-2 text-green-600" />
            Practice Micro-drills
          </h3>
          
          <div className="space-y-3">
            {microDrills.map((drill, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-green-200">
                <div className="flex-shrink-0 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                  {index + 1}
                </div>
                <p className="text-green-800 leading-relaxed">{drill}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-4 p-3 bg-green-100 rounded-lg">
            <p className="text-sm text-green-800">
              <strong>Tip:</strong> Practice these drills regularly to improve your speaking skills. 
              Focus on one area at a time for best results.
            </p>
          </div>
        </div>
      )}

      {/* Score Summary */}
      <div className="card bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(scores).map(([dimension, score]) => (
            <div key={dimension} className="text-center">
              <div className="text-2xl font-bold text-gray-900">{score}</div>
              <div className="text-xs text-gray-600">{getDimensionLabel(dimension)}</div>
            </div>
          ))}
        </div>
        {scores.overall && (
          <div className="mt-4 pt-4 border-t border-gray-200 text-center">
            <div className="text-3xl font-bold text-primary-600">{scores.overall}</div>
            <div className="text-sm text-gray-600">Overall Band Score</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackBlock;
