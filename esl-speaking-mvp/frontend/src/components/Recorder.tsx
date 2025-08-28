/**
 * Recorder Component - Handles audio recording for speaking practice
 * 
 * This component allows users to:
 * 1. Start recording their voice
 * 2. See a live timer while recording
 * 3. Stop recording when finished
 * 4. Play back their recording
 * 5. Record again if needed
 * 
 * It uses the Web Audio API to capture microphone input and create audio files.
 */
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, RotateCcw } from 'lucide-react';
import { AudioRecorder, AudioPlayer, formatTime } from '../lib/audio';

/**
 * Props that the Recorder component receives from its parent
 * 
 * onRecordingComplete: Called when recording is finished, passes the audio file
 * onRecordingStart: Called when recording begins
 * onRecordingStop: Called when recording ends (either by stopping or error)
 * isActive: Whether the recorder should be visible and functional
 * isRecording: Whether recording is currently in progress
 */
interface RecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  onRecordingStart: () => void;
  onRecordingStop: () => void;
  isActive: boolean;
  isRecording: boolean;
}

const Recorder: React.FC<RecorderProps> = ({
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
  isActive,
  isRecording
}) => {
  const [recorder] = useState(() => new AudioRecorder());
  const [player] = useState(() => new AudioPlayer());
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>([]);
  
  const recordingIntervalRef = useRef<NodeJS.Timeout>();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isRecording) {
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 0.1);
      }, 100);
    } else {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }

    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    };
  }, [isRecording]);

  const startRecording = async () => {
    try {
      console.log('Starting recording...');
      await recorder.startRecording();
      console.log('Recording started successfully');
      onRecordingStart(); // Notify parent component
      setRecordingTime(0);
      setAudioLevels([]);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Failed to start recording. Please check microphone permissions.');
    }
  };

  const stopRecording = async () => {
    try {
      console.log('Stopping recording...');
      const blob = await recorder.stopRecording();
      console.log('Recording stopped, blob size:', blob.size);
      setAudioBlob(blob);
      onRecordingComplete(blob);
      onRecordingStop(); // Notify parent component
      
      // Generate audio levels for visualization
      const levels = await player.getAudioLevels(blob);
      setAudioLevels(levels);
    } catch (error) {
      console.error('Failed to stop recording:', error);
      onRecordingStop(); // Still notify parent even on error
    }
  };

  const playRecording = async () => {
    if (!audioBlob) return;
    
    if (isPlaying) {
      // If already playing, pause it
      player.pauseAudio();
      setIsPlaying(false);
    } else {
      // If paused or stopped, resume or start playing
      setIsPlaying(true);
      try {
        if (player.isPlaying()) {
          player.resumeAudio();
        } else {
          await player.playAudio(audioBlob);
        }
      } catch (error) {
        console.error('Failed to play recording:', error);
        setIsPlaying(false);
      }
    }
  };

  const resetRecording = () => {
    setAudioBlob(null);
    setRecordingTime(0);
    setAudioLevels([]);
  };

  const testRecording = async () => {
    try {
      console.log('Testing recording functionality...');
      const testStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('Test microphone access successful');
      testStream.getTracks().forEach(track => track.stop());
      alert('Microphone test successful! Recording should work now.');
    } catch (error) {
      console.error('Microphone test failed:', error);
      alert(`Microphone test failed: ${error}`);
    }
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas || audioLevels.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#3b82f6';
    
    const barWidth = width / audioLevels.length;
    const maxHeight = height * 0.8;
    
    audioLevels.forEach((level, index) => {
      const barHeight = level * maxHeight;
      const x = index * barWidth;
      const y = (height - barHeight) / 2;
      
      ctx.fillRect(x, y, barWidth - 1, barHeight);
    });
  };

  useEffect(() => {
    drawWaveform();
  }, [audioLevels]);

  if (!isActive) {
    return null;
  }

  return (
    <div className="card max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Audio Recorder
        </h3>
        <p className="text-sm text-gray-600">
          Record your speaking response to the cue card
        </p>
      </div>

      {/* Recording Controls */}
      <div className="flex justify-center space-x-4 mb-6">
        {!audioBlob && !isRecording && (
          <>
            <button
              onClick={startRecording}
              className="btn-primary flex items-center space-x-2"
            >
              <Mic className="w-5 h-5" />
              <span>Start Recording</span>
            </button>
            
            <button
              onClick={testRecording}
              className="btn-secondary flex items-center space-x-2"
            >
              <Mic className="w-5 h-5" />
              <span>Test Microphone</span>
            </button>
          </>
        )}

        {isRecording && (
          <button
            onClick={stopRecording}
            className="btn-secondary flex items-center space-x-2"
          >
            <Square className="w-5 h-5" />
            <span>Stop Recording</span>
          </button>
        )}

        {audioBlob && !isRecording && (
          <>
            <button
              onClick={playRecording}
              className="btn-primary flex items-center space-x-2"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isPlaying ? 'Pause' : 'Play Recording'}</span>
            </button>

            <button
              onClick={resetRecording}
              className="btn-secondary flex items-center space-x-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Record Again</span>
            </button>
          </>
        )}
      </div>

      {/* Recording Timer */}
      {isRecording && (
        <div className="text-center mb-6">
          <div className="text-2xl font-mono font-bold text-red-600">
            {formatTime(Math.floor(recordingTime))}
          </div>
          <p className="text-sm text-gray-600">Recording...</p>
        </div>
      )}

      {/* Waveform Visualization */}
      {audioLevels.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Audio Waveform</h4>
          <canvas
            ref={canvasRef}
            width={400}
            height={100}
            className="w-full h-24 bg-gray-100 rounded border"
          />
        </div>
      )}

      {/* Recording Status */}
      <div className="text-center">
        {!audioBlob && !isRecording && (
          <p className="text-sm text-gray-500">
            Click "Start Recording" to begin your response
          </p>
        )}
        
        {isRecording && (
          <p className="text-sm text-red-600">
            Recording in progress... Speak clearly into your microphone
          </p>
        )}
        
        {audioBlob && !isRecording && (
          <p className="text-sm text-green-600">
            Recording complete! You can play it back or record again
          </p>
        )}
      </div>

      {/* Debug Info */}
      <div className="mt-4 text-xs text-gray-400 text-center">
        <p>Debug: isRecording={isRecording.toString()}</p>
        <p>Audio Blob: {audioBlob ? `${audioBlob.size} bytes` : 'None'}</p>
      </div>
    </div>
  );
};

export default Recorder;
