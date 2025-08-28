import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ScoreCardProps {
  dimension: string;
  score: number;
  label: string;
  description: string;
  previousScore?: number;
}

const ScoreCard: React.FC<ScoreCardProps> = ({
  dimension,
  score,
  label,
  description,
  previousScore
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 7.0) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 6.0) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (score >= 5.0) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreLevel = (score: number) => {
    if (score >= 8.0) return 'Expert';
    if (score >= 7.0) return 'Good';
    if (score >= 6.0) return 'Competent';
    if (score >= 5.0) return 'Modest';
    if (score >= 4.0) return 'Limited';
    return 'Basic';
  };

  const getTrendIcon = () => {
    if (!previousScore) return <Minus className="w-4 h-4 text-gray-400" />;
    
    if (score > previousScore) {
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    } else if (score < previousScore) {
      return <TrendingDown className="w-4 h-4 text-red-500" />;
    } else {
      return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTrendText = () => {
    if (!previousScore) return 'No previous data';
    
    if (score > previousScore) {
      return `+${(score - previousScore).toFixed(1)} from last attempt`;
    } else if (score < previousScore) {
      return `${(score - previousScore).toFixed(1)} from last attempt`;
    } else {
      return 'No change from last attempt';
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{dimension}</h3>
          <p className="text-sm text-gray-600">{label}</p>
        </div>
        
        <div className="flex items-center space-x-2">
          {getTrendIcon()}
          <span className="text-xs text-gray-500">{getTrendText()}</span>
        </div>
      </div>

      <div className={`text-center p-4 rounded-lg border-2 ${getScoreColor(score)}`}>
        <div className="text-4xl font-bold mb-2">{score}</div>
        <div className="text-sm font-medium">{getScoreLevel(score)}</div>
      </div>

      <div className="mt-4">
        <p className="text-sm text-gray-700">{description}</p>
      </div>

      {/* Score breakdown tooltip */}
      <div className="mt-3 text-xs text-gray-500">
        <details className="group">
          <summary className="cursor-pointer hover:text-gray-700">
            How is this score calculated?
          </summary>
          <div className="mt-2 p-3 bg-gray-50 rounded text-gray-600">
            <p className="mb-2">
              <strong>{dimension}</strong> scores are based on:
            </p>
            <ul className="list-disc list-inside space-y-1">
              {dimension === 'FC' && (
                <>
                  <li>Speaking pace (words per minute)</li>
                  <li>Pause duration and frequency</li>
                  <li>Use of filler words</li>
                </>
              )}
              {dimension === 'LR' && (
                <>
                  <li>Vocabulary diversity (TTR)</li>
                  <li>Word variety and repetition</li>
                  <li>Lexical range and accuracy</li>
                </>
              )}
              {dimension === 'GRA' && (
                <>
                  <li>Grammar error frequency</li>
                  <li>Sentence structure complexity</li>
                  <li>Subject-verb agreement</li>
                </>
              )}
              {dimension === 'PR' && (
                <>
                  <li>Audio energy consistency</li>
                  <li>Pause patterns and timing</li>
                  <li>Overall speech clarity</li>
                </>
              )}
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
};

export default ScoreCard;
