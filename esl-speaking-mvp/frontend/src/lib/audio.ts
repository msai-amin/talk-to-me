/**
 * AudioRecorder Class - Handles recording audio from the user's microphone
 * 
 * This class uses the Web Audio API to:
 * 1. Request microphone permission from the user
 * 2. Start recording when requested
 * 3. Collect audio data in small chunks
 * 4. Stop recording and combine chunks into a single audio file
 * 5. Clean up resources when done
 * 
 * It's like a digital tape recorder for the web browser.
 */
export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;  // The actual recording device
  private audioChunks: Blob[] = [];                    // Small pieces of audio data
  private stream: MediaStream | null = null;           // Connection to microphone
  private isRecording = false;                         // Whether we're currently recording
  private startTime: number = 0;                       // When recording started

  async startRecording(): Promise<void> {
    try {
      // Check if MediaRecorder is supported
      if (!window.MediaRecorder) {
        throw new Error('MediaRecorder is not supported in this browser');
      }
      
      console.log('Requesting microphone access...');
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        } 
      });
      console.log('Microphone access granted');

      // Try different MIME types for better browser compatibility
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/webm';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'audio/mp4';
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = ''; // Let browser choose default
          }
        }
      }
      
      console.log('Using MIME type:', mimeType);
      
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: mimeType || undefined
      });

      this.audioChunks = [];
      this.isRecording = true;

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.startTime = Date.now();
      this.mediaRecorder.start(100); // Collect data every 100ms
      console.log('MediaRecorder started successfully');
    } catch (error) {
      throw new Error(`Failed to start recording: ${error}`);
    }
  }

  stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || !this.isRecording) {
        reject(new Error('Not recording'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        this.isRecording = false;
        this.stopStream();
        
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  private stopStream(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  getRecordingTime(): number {
    if (!this.mediaRecorder || !this.isRecording) return 0;
    return Date.now() - this.startTime;
  }
}

export class AudioPlayer {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private currentAudio: HTMLAudioElement | null = null;  // Track current audio element

  async playAudio(audioBlob: Blob): Promise<void> {
    // Stop any currently playing audio
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }

    const audioUrl = URL.createObjectURL(audioBlob);
    this.currentAudio = new Audio(audioUrl);
    
    return new Promise((resolve, reject) => {
      if (!this.currentAudio) return;
      
      this.currentAudio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        this.currentAudio = null;
        resolve();
      };
      this.currentAudio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        this.currentAudio = null;
        reject(new Error('Audio playback failed'));
      };
      this.currentAudio.play();
    });
  }

  pauseAudio(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
    }
  }

  resumeAudio(): void {
    if (this.currentAudio) {
      this.currentAudio.play();
    }
  }

  stopAudio(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;  // Reset to beginning
      this.currentAudio = null;
    }
  }

  isPlaying(): boolean {
    return this.currentAudio ? !this.currentAudio.paused : false;
  }

  async getAudioLevels(audioBlob: Blob): Promise<number[]> {
    try {
      this.audioContext = new AudioContext();
      const arrayBuffer = await audioBlob.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      
      const source = this.audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.analyser);
      
      const bufferLength = this.analyser.frequencyBinCount;
      this.dataArray = new Uint8Array(bufferLength);
      
      const levels: number[] = [];
      const sampleRate = 30; // 30 samples per second
      const totalSamples = Math.ceil(audioBuffer.duration * sampleRate);
      
      for (let i = 0; i < totalSamples; i++) {
        this.analyser.getByteFrequencyData(this.dataArray);
        const average = this.dataArray.reduce((a, b) => a + b) / bufferLength;
        levels.push(average / 255); // Normalize to 0-1
      }
      
      return levels;
    } finally {
      if (this.audioContext) {
        this.audioContext.close();
      }
    }
  }
}

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};
