import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader2, ArrowLeft, Calendar, Clock, Mic, TrendingUp } from 'lucide-react';
import ScoreCard from '../components/ScoreCard';
import FeedbackBlock from '../components/FeedbackBlock';
import { apiClient, Attempt, Cue } from '../lib/api';

const AttemptPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [cue, setCue] = useState<Cue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadAttempt(id);
    }
  }, [id]);

  const loadAttempt = async (attemptId: string) => {
    try {
      setLoading(true);
      const attemptData = await apiClient.getAttempt(attemptId);
      setAttempt(attemptData);
      
      // Load cue information
      const cues = await apiClient.getCues();
      const cueData = cues.find(c => c.id === attemptData.cue_id);
      setCue(cueData || null);
    } catch (error) {
      setError('Failed to load attempt details');
      console.error('Error loading attempt:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getOverallScoreColor = (score: number) => {
    if (score >= 7.0) return 'text-green-600';
    if (score >= 6.0) return 'text-blue-600';
    if (score >= 5.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary-600" />
          <p className="text-gray-600">Loading attempt details...</p>
        </div>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Attempt</h2>
        <p className="text-gray-600 mb-4">{error || 'Attempt not found'}</p>
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2 text-primary-600 hover:text-primary-700">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Practice</span>
        </Link>
        
        <div className="text-right">
          <div className="text-sm text-gray-500">Attempt ID</div>
          <div className="font-mono text-sm text-gray-700">{attempt.id}</div>
        </div>
      </div>

      {/* Attempt Summary */}
      <div className="card">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Cue Information */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Speaking Topic</h2>
            {cue && (
              <div className="space-y-3">
                <h3 className="text-lg font-medium text-gray-900">{cue.title}</h3>
                <ul className="space-y-2">
                  {cue.bullets.map((bullet, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="flex-shrink-0 w-2 h-2 bg-gray-400 rounded-full mt-2"></span>
                      <span className="text-gray-700">{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Attempt Details */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Attempt Details</h2>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <span className="text-gray-700">{formatDate(attempt.created_at)}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-gray-400" />
                <span className="text-gray-700">
                  Duration: {Math.floor(attempt.duration_sec / 60)}:{(attempt.duration_sec % 60).toString().padStart(2, '0')}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Mic className="w-5 h-5 text-gray-400" />
                <span className="text-gray-700">Words per minute: {attempt.wpm.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Score */}
      <div className="card text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Overall Performance</h2>
        <div className="flex items-center justify-center space-x-4 mb-6">
          <TrendingUp className="w-8 h-8 text-primary-600" />
          <div className={`text-6xl font-bold ${getOverallScoreColor(attempt.overall)}`}>
            {attempt.overall}
          </div>
          <TrendingUp className="w-8 h-8 text-primary-600" />
        </div>
        <p className="text-lg text-gray-600">Overall IELTS Band Score</p>
      </div>

      {/* Individual Scores */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Detailed Scores</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <ScoreCard
            dimension="FC"
            score={attempt.scores.FC}
            label="Fluency & Coherence"
            description="Measures your speaking pace, pauses, and use of filler words"
          />
          <ScoreCard
            dimension="LR"
            score={attempt.scores.LR}
            label="Lexical Resource"
            description="Assesses your vocabulary diversity and word variety"
          />
          <ScoreCard
            dimension="GRA"
            score={attempt.scores.GRA}
            label="Grammar & Accuracy"
            description="Evaluates your grammar usage and sentence structure"
          />
          <ScoreCard
            dimension="PR"
            score={attempt.scores.PR}
            label="Pronunciation"
            description="Measures your speech clarity and pronunciation patterns"
          />
        </div>
      </div>

      {/* Transcript */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Transcript</h2>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{attempt.transcript}</p>
        </div>
        <div className="mt-3 text-sm text-gray-500">
          <p>This transcript was automatically generated from your audio recording.</p>
        </div>
      </div>

      {/* Feedback */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Detailed Feedback & Practice</h2>
        <FeedbackBlock feedback={attempt.feedback} scores={attempt.scores} />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4">
        <Link to="/" className="btn-primary">
          Practice Another Topic
        </Link>
        <Link to="/trends" className="btn-secondary">
          View Progress Trends
        </Link>
      </div>
    </div>
  );
};

export default AttemptPage;
