import React, { useState, useEffect, useCallback } from 'react';
import { Clock, Mic, MicOff } from 'lucide-react';

interface TimerProps {
  prepTime: number;
  speakTime: number;
  onPrepComplete: () => void;
  onSpeakComplete: () => void;
  isActive: boolean;
}

const Timer: React.FC<TimerProps> = ({
  prepTime,
  speakTime,
  onPrepComplete,
  onSpeakComplete,
  isActive
}) => {
  const [phase, setPhase] = useState<'prep' | 'speak' | 'complete'>('prep');
  const [timeLeft, setTimeLeft] = useState(prepTime);
  const [isRunning, setIsRunning] = useState(false);

  const startTimer = useCallback(() => {
    setIsRunning(true);
  }, []);

  const stopTimer = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    setPhase('prep');
    setTimeLeft(prepTime);
    setIsRunning(false);
  }, [prepTime]);

  useEffect(() => {
    if (!isActive) {
      resetTimer();
      return;
    }

    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (phase === 'prep') {
            setPhase('speak');
            setTimeLeft(speakTime);
            onPrepComplete();
            return speakTime;
          } else {
            setPhase('complete');
            setIsRunning(false);
            onSpeakComplete();
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, phase, prepTime, speakTime, onPrepComplete, onSpeakComplete, isActive, resetTimer]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPhaseColor = () => {
    switch (phase) {
      case 'prep':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'speak':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'complete':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPhaseIcon = () => {
    switch (phase) {
      case 'prep':
        return <Clock className="w-5 h-5" />;
      case 'speak':
        return <Mic className="w-5 h-5" />;
      case 'complete':
        return <MicOff className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getPhaseText = () => {
    switch (phase) {
      case 'prep':
        return 'Preparation Time';
      case 'speak':
        return 'Speaking Time';
      case 'complete':
        return 'Time Complete';
      default:
        return 'Preparation Time';
    }
  };

  return (
    <div className="card max-w-md mx-auto">
      <div className={`flex items-center justify-center p-4 rounded-lg border-2 ${getPhaseColor()}`}>
        {getPhaseIcon()}
        <span className="ml-2 font-semibold">{getPhaseText()}</span>
      </div>
      
      <div className="text-center mt-4">
        <div className="text-4xl font-mono font-bold text-gray-900">
          {formatTime(timeLeft)}
        </div>
        
        <div className="mt-4 space-y-2">
          {!isRunning && isActive && phase !== 'complete' && (
            <button
              onClick={startTimer}
              className="btn-primary w-full"
            >
              Start {phase === 'prep' ? 'Preparation' : 'Speaking'}
            </button>
          )}
          
          {isRunning && (
            <button
              onClick={stopTimer}
              className="btn-secondary w-full"
            >
              Pause
            </button>
          )}
          
          {phase === 'complete' && (
            <button
              onClick={resetTimer}
              className="btn-primary w-full"
            >
              Reset Timer
            </button>
          )}
        </div>
      </div>
      
      <div className="mt-4 text-sm text-gray-600 text-center">
        {phase === 'prep' && (
          <p>Use this time to prepare your answer</p>
        )}
        {phase === 'speak' && (
          <p>Speak for up to 2 minutes about the topic</p>
        )}
        {phase === 'complete' && (
          <p>Time is up! Review your recording</p>
        )}
      </div>
    </div>
  );
};

export default Timer;
