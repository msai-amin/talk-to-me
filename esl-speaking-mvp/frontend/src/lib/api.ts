/**
 * API Client - Handles communication between frontend and backend
 * 
 * This file defines:
 * 1. Data types (interfaces) for what we send/receive
 * 2. Functions to call our backend API
 * 3. Error handling for network requests
 * 
 * Think of it as the "messenger" that carries information between the user interface
 * and our server where the analysis happens.
 */

/**
 * Cue Interface - Represents a speaking topic
 * 
 * id: Unique identifier for the topic
 * title: The main speaking question (e.g., "Describe a memorable journey")
 * bullets: Points to guide the response (e.g., ["where you went", "who you traveled with"])
 */
export interface Cue {
  id: string;
  title: string;
  bullets: string[];
}

export interface Attempt {
  id: string;
  created_at: string;
  cue_id: string;
  audio_path: string;
  transcript: string;
  features: Record<string, any>;
  scores: Record<string, number>;
  overall: number;
  feedback: string;
  duration_sec: number;
  wpm: number;
  prep_seconds: number;
  speak_seconds: number;
}

export interface ASRResponse {
  transcript: string;
  duration_sec: number;
}

export interface AttemptListResponse {
  attempts: Attempt[];
  total: number;
  page: number;
  size: number;
}

const API_BASE = '/api';

class ApiClient {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Cues
  async getCues(): Promise<Cue[]> {
    return this.request<Cue[]>('/cues');
  }

  // ASR
  async transcribeAudio(audioBlob: Blob): Promise<ASRResponse> {
    const formData = new FormData();
    formData.append('audio_file', audioBlob, 'recording.wav');

    const response = await fetch(`${API_BASE}/asr`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`ASR request failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Attempts
  async createAttempt(audioBlob: Blob, cueId: string): Promise<Attempt> {
    const formData = new FormData();
    formData.append('audio_file', audioBlob, 'recording.wav');
    formData.append('cue_id', cueId);

    const response = await fetch(`${API_BASE}/attempts`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Create attempt failed: ${response.statusText}`);
    }

    return response.json();
  }

  async getAttempts(page: number = 1, size: number = 10): Promise<AttemptListResponse> {
    return this.request<AttemptListResponse>(`/attempts?page=${page}&size=${size}`);
  }

  async getAttempt(id: string): Promise<Attempt> {
    return this.request<Attempt>(`/attempts/${id}`);
  }

  // Scoring
  async getScoringExplanation(attemptId: string): Promise<any> {
    return this.request(`/scoring/explanation/${attemptId}`);
  }

  async getAttemptFeatures(attemptId: string): Promise<any> {
    return this.request(`/scoring/features/${attemptId}`);
  }
}

export const apiClient = new ApiClient();
