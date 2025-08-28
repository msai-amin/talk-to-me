import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, TrendingUp, Calendar, Target, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiClient, Attempt } from '../lib/api';

const Trends: React.FC = () => {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadAttempts();
  }, [currentPage]);

  const loadAttempts = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getAttempts(currentPage, 20);
      setAttempts(response.attempts);
      setTotalPages(response.pages || 1);
    } catch (error) {
      setError('Failed to load attempts');
      console.error('Error loading attempts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 7.0) return 'bg-green-100 text-green-800';
    if (score >= 6.0) return 'bg-blue-100 text-blue-800';
    if (score >= 5.0) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getScoreLevel = (score: number) => {
    if (score >= 8.0) return 'Expert';
    if (score >= 7.0) return 'Good';
    if (score >= 6.0) return 'Competent';
    if (score >= 5.0) return 'Modest';
    if (score >= 4.0) return 'Limited';
    return 'Basic';
  };

  const calculateStats = () => {
    if (attempts.length === 0) return null;

    const overallScores = attempts.map(a => a.overall);
    const avgScore = overallScores.reduce((a, b) => a + b, 0) / overallScores.length;
    const bestScore = Math.max(...overallScores);
    const recentScore = attempts[0]?.overall || 0;
    const totalAttempts = attempts.length;

    return {
      average: avgScore.toFixed(1),
      best: bestScore.toFixed(1),
      recent: recentScore.toFixed(1),
      total: totalAttempts
    };
  };

  const chartData = attempts
    .slice()
    .reverse()
    .map((attempt, index) => ({
      name: formatDate(attempt.created_at),
      overall: attempt.overall,
      fc: attempt.scores.FC,
      lr: attempt.scores.LR,
      gra: attempt.scores.GRA,
      pr: attempt.scores.PR,
      attemptId: attempt.id
    }));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary-600" />
          <p className="text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Trends</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button onClick={loadAttempts} className="btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  const stats = calculateStats();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Your Progress Trends</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Track your IELTS speaking performance over time and identify areas for improvement
        </p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid gap-6 md:grid-cols-4">
          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="w-6 h-6 text-primary-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.average}</div>
            <div className="text-sm text-gray-600">Average Score</div>
          </div>

          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.best}</div>
            <div className="text-sm text-gray-600">Best Score</div>
          </div>

          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.recent}</div>
            <div className="text-sm text-gray-600">Recent Score</div>
          </div>

          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Attempts</div>
          </div>
        </div>
      )}

      {/* Progress Chart */}
      {attempts.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Score Progress Over Time</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 9]} />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    value.toFixed(1), 
                    name === 'overall' ? 'Overall' : 
                    name === 'fc' ? 'Fluency' :
                    name === 'lr' ? 'Lexical' :
                    name === 'gra' ? 'Grammar' :
                    name === 'pr' ? 'Pronunciation' : name
                  ]}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="overall" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="fc" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={{ fill: '#10b981', strokeWidth: 1, r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="lr" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b', strokeWidth: 1, r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="gra" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  dot={{ fill: '#8b5cf6', strokeWidth: 1, r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="pr" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: '#ef4444', strokeWidth: 1, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-sm text-gray-600 text-center">
            <p>Blue line: Overall score | Green: Fluency | Yellow: Lexical | Purple: Grammar | Red: Pronunciation</p>
          </div>
        </div>
      )}

      {/* Recent Attempts */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Attempts</h2>
        {attempts.length === 0 ? (
          <div className="card text-center">
            <p className="text-gray-600 mb-4">No attempts yet. Start practicing to see your progress!</p>
            <Link to="/" className="btn-primary">
              Start Practicing
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {attempts.map((attempt) => (
              <div key={attempt.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-sm text-gray-500">
                        {formatDate(attempt.created_at)}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(attempt.overall)}`}>
                        {attempt.overall} - {getScoreLevel(attempt.overall)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Duration: {Math.floor(attempt.duration_sec / 60)}:{(attempt.duration_sec % 60).toString().padStart(2, '0')} | 
                      WPM: {attempt.wpm.toFixed(1)}
                    </p>
                  </div>
                  <Link 
                    to={`/attempt/${attempt.id}`}
                    className="btn-secondary text-sm"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <span className="flex items-center px-4 text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="text-center">
        <Link to="/" className="btn-primary">
          Practice New Topic
        </Link>
      </div>
    </div>
  );
};

export default Trends;
