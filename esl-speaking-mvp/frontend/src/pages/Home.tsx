import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import CueCard from '../components/CueCard';
import Timer from '../components/Timer';
import Recorder from '../components/Recorder';
import { apiClient, Cue } from '../lib/api';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [cues, setCues] = useState<Cue[]>([]);
  const [selectedCue, setSelectedCue] = useState<Cue | null>(null);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCues();
  }, []);

  const loadCues = async () => {
    try {
      setLoading(true);
      const cuesData = await apiClient.getCues();
      setCues(cuesData);
    } catch (error) {
      setError('Failed to load cue cards');
      console.error('Error loading cues:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCueSelect = (cue: Cue) => {
    setSelectedCue(cue);
    setIsTimerActive(false);
    setIsRecording(false);
    setAudioBlob(null);
    setError(null);
  };

  const handlePrepComplete = () => {
    setIsRecording(true);
  };

  const handleSpeakComplete = () => {
    setIsRecording(false);
  };

  const handleRecordingComplete = (blob: Blob) => {
    setAudioBlob(blob);
  };

  const handleSubmit = async () => {
    if (!audioBlob || !selectedCue) return;

    try {
      setIsProcessing(true);
      setError(null);

      const attempt = await apiClient.createAttempt(audioBlob, selectedCue.id);
      
      // Navigate to attempt results
      navigate(`/attempt/${attempt.id}`);
    } catch (error) {
      setError('Failed to submit attempt. Please try again.');
      console.error('Error submitting attempt:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary-600" />
          <p className="text-gray-600">Loading cue cards...</p>
        </div>
      </div>
    );
  }

  if (error && !selectedCue) {
    return (
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Cues</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={loadCues}
          className="btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          IELTS Speaking Part 2 Practice
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Choose a cue card, prepare your response, then record yourself speaking for up to 2 minutes. 
          Get instant feedback on your performance across all IELTS speaking criteria.
        </p>
      </div>

      {/* Cue Selection */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Choose a Cue Card</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cues.map((cue) => (
            <CueCard
              key={cue.id}
              cue={cue}
              isSelected={selectedCue?.id === cue.id}
              onClick={() => handleCueSelect(cue)}
            />
          ))}
        </div>
      </div>

      {/* Timer and Recording Section */}
      {selectedCue && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Your Selected Topic</h2>
            <CueCard cue={selectedCue} isSelected={false} />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Timer */}
            <Timer
              prepTime={60}
              speakTime={120}
              onPrepComplete={handlePrepComplete}
              onSpeakComplete={handleSpeakComplete}
              isActive={isTimerActive}
            />

            {/* Recorder */}
            <Recorder
              onRecordingComplete={handleRecordingComplete}
              onRecordingStart={() => setIsRecording(true)}
              onRecordingStop={() => setIsRecording(false)}
              isActive={selectedCue !== null}
              isRecording={isRecording}
            />
          </div>

          {/* Submit Button */}
          {audioBlob && !isProcessing && (
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-green-600 font-medium">Recording Complete!</span>
              </div>
              <button
                onClick={handleSubmit}
                className="btn-primary text-lg px-8 py-3"
              >
                Submit & Get Feedback
              </button>
            </div>
          )}

          {isProcessing && (
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
                <span className="text-primary-600 font-medium">Processing your recording...</span>
              </div>
              <p className="text-gray-600 text-sm">
                This may take a few moments. We're transcribing your audio and analyzing your performance.
              </p>
            </div>
          )}

          {error && (
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-red-600 font-medium">Error</span>
              </div>
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={() => setError(null)}
                className="btn-secondary"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      {!selectedCue && (
        <div className="card max-w-2xl mx-auto">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">How to Practice</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs font-semibold">1</span>
              <p>Select a cue card from the options above</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs font-semibold">2</span>
              <p>Use the 1-minute preparation time to plan your response</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs font-semibold">3</span>
              <p>Record yourself speaking for up to 2 minutes about the topic</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs font-semibold">4</span>
              <p>Submit your recording to receive detailed feedback and scores</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
