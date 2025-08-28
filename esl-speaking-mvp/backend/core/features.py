"""
Feature Extraction Module - Analyzes speech recordings to understand speaking quality

This module takes a transcript (what someone said) and audio file, then calculates:
- How fast they speak (words per minute)
- How many filler words they use (um, uh, like)
- How varied their vocabulary is
- How many grammar mistakes they make
- How clear their pronunciation is

These features are used to calculate IELTS scores.
"""
import re
from typing import Dict, Any
import numpy as np
import librosa


def extract_features(transcript: str, duration_sec: float, audio_path: str = None) -> Dict[str, Any]:
    """
    Extract features from transcript and audio for scoring
    
    This function analyzes how well someone spoke by looking at:
    1. Speed: How many words per minute they spoke
    2. Vocabulary: How varied their word choice was
    3. Grammar: How many mistakes they made
    4. Pronunciation: How clear their speech was
    
    Args:
        transcript: What the person actually said (converted from speech to text)
        duration_sec: How long they spoke in seconds
        audio_path: Where their audio recording is stored (optional)
        
    Returns:
        Dictionary containing all the calculated features (like a report card)
    """
    features = {}
    
    # STEP 1: Calculate basic speaking speed
    # Split the transcript into individual words and count them
    words = transcript.lower().split()  # Convert to lowercase and split by spaces
    word_count = len(words)  # Count total words
    
    # Calculate words per minute (WPM) - this shows how fast they speak
    # Formula: (total words / time in seconds) × 60 seconds
    features["wpm"] = float((word_count / duration_sec) * 60) if duration_sec > 0 else 0.0
    
    # STEP 2: Detect filler words (words that don't add meaning)
    # Filler words like "um", "uh", "like" show nervousness or lack of preparation
    filler_words = ["um", "uh", "like", "you know", "sort of", "kind of", "well", "so", "basically"]
    filler_count = 0
    
    # Count how many times each filler word appears in the transcript
    for filler in filler_words:
        # Use regex to find whole words only (not parts of other words)
        filler_count += len(re.findall(r'\b' + re.escape(filler) + r'\b', transcript.lower()))
    
    # Calculate fillers per minute (like WPM but for filler words)
    features["fillers_per_min"] = float((filler_count / duration_sec) * 60) if duration_sec > 0 else 0.0
    
    # Lexical diversity (Type-Token Ratio)
    unique_words = set(words)
    features["ttr"] = float(len(unique_words) / word_count) if word_count > 0 else 0.0
    
    # Moving Average Type-Token Ratio (simplified)
    if word_count >= 10:
        window_size = min(10, word_count // 2)
        mattr_values = []
        for i in range(0, word_count - window_size + 1):
            window = words[i:i + window_size]
            window_unique = len(set(window))
            mattr_values.append(window_unique / window_size)
        features["mattr"] = float(np.mean(mattr_values)) if mattr_values else 0.0
    else:
        features["mattr"] = features["ttr"]
    
    # Grammar error approximation (simple heuristics)
    grammar_errors = 0
    if word_count > 0:
        # Count obvious patterns (simplified)
        # Subject-verb agreement heuristics
        grammar_errors += len(re.findall(r'\b(he|she|it)\s+(are|were)\b', transcript, re.IGNORECASE))
        grammar_errors += len(re.findall(r'\b(i|you|we|they)\s+(is|was)\b', transcript, re.IGNORECASE))
        
        # Repeated fragments
        grammar_errors += len(re.findall(r'\b(\w+)\s+\1\b', transcript))
        
        # Basic sentence structure issues
        grammar_errors += len(re.findall(r'\b(and|but|so)\s+(and|but|so)\b', transcript, re.IGNORECASE))
    
    features["grammar_errors_per_100_tokens"] = float((grammar_errors / word_count) * 100) if word_count > 0 else 0.0
    
    # Audio-based features (if available)
    if audio_path:
        try:
            y, sr = librosa.load(audio_path, sr=16000)
            
            # Energy variability (pronunciation proxy)
            energy = librosa.feature.rms(y=y)[0]
            features["energy_var"] = float(np.var(energy)) if len(energy) > 0 else 0.0
            
            # Pause detection (simplified)
            # Find silence segments
            silence_threshold = 0.01
            silence_mask = energy < silence_threshold
            silence_segments = librosa.effects.split(y, top_db=20)
            silence_durations = [(end - start) / sr for start, end in silence_segments]
            features["mean_pause_ms"] = float(np.mean(silence_durations) * 1000) if silence_durations else 0.0
            
        except Exception as e:
            print(f"Warning: Could not extract audio features: {e}")
            features["energy_var"] = 0.1  # Default value
            features["mean_pause_ms"] = 500  # Default value
    else:
        # Default values when audio not available
        features["energy_var"] = 0.1
        features["mean_pause_ms"] = 500
    
    return features


def get_feature_summary(features: Dict[str, Any]) -> str:
    """Get a human-readable summary of features"""
    summary = []
    summary.append(f"Words per minute: {features['wpm']:.1f}")
    summary.append(f"Filler words per minute: {features['fillers_per_min']:.1f}")
    summary.append(f"Lexical diversity (TTR): {features['ttr']:.2f}")
    summary.append(f"Moving average TTR: {features['mattr']:.2f}")
    summary.append(f"Grammar errors per 100 tokens: {features['grammar_errors_per_100_tokens']:.1f}")
    summary.append(f"Energy variability: {features['energy_var']:.2f}")
    summary.append(f"Mean pause duration: {features['mean_pause_ms']:.0f}ms")
    
    return "\n".join(summary)
