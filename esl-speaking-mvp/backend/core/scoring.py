"""
IELTS Scoring Module - Converts speech analysis into IELTS band scores

This module takes the features we extracted (speed, vocabulary, grammar, pronunciation)
and converts them into IELTS band scores (0-9) for four areas:

1. Fluency & Coherence (FC): How smoothly and logically they speak
2. Lexical Resource (LR): How varied and appropriate their vocabulary is  
3. Grammatical Range & Accuracy (GRA): How correct their grammar is
4. Pronunciation (PR): How clear and understandable their speech is

Each area gets a score from 0-9, then we calculate an overall average.
"""
import numpy as np
from typing import Dict, Any


def score_fc(features: Dict[str, Any]) -> float:
    """
    Score Fluency/Coherence (FC) - How smoothly and logically someone speaks
    
    This function looks at:
    - Speaking speed (words per minute) - too slow or too fast is bad
    - Pause length - long pauses make speech choppy
    - Filler words - too many "um", "uh" make speech unclear
    
    Args:
        features: Dictionary containing speech analysis (WPM, pauses, fillers)
        
    Returns:
        IELTS band score from 0-9 (higher is better)
    """
    wpm = features.get("wpm", 0)
    mean_pause_ms = features.get("mean_pause_ms", 500)
    fillers_per_min = features.get("fillers_per_min", 0)
    
    # WPM scoring (optimal range: 120-150)
    if wpm < 60:
        wpm_score = 3.0
    elif wpm < 90:
        wpm_score = 4.0
    elif wpm < 120:
        wpm_score = 5.0
    elif wpm < 150:
        wpm_score = 6.5
    elif wpm < 180:
        wpm_score = 7.5
    else:
        wpm_score = 8.5
    
    # Pause scoring (lower is better)
    if mean_pause_ms > 1000:
        pause_score = 4.0
    elif mean_pause_ms > 800:
        pause_score = 5.0
    elif mean_pause_ms > 600:
        pause_score = 6.0
    elif mean_pause_ms > 400:
        pause_score = 7.0
    else:
        pause_score = 8.0
    
    # Filler scoring (lower is better)
    if fillers_per_min > 8:
        filler_score = 4.0
    elif fillers_per_min > 6:
        filler_score = 5.0
    elif fillers_per_min > 4:
        filler_score = 6.0
    elif fillers_per_min > 2:
        filler_score = 7.0
    else:
        filler_score = 8.5
    
    # Weighted average
    fc_score = (wpm_score * 0.4 + pause_score * 0.4 + filler_score * 0.2)
    
    # Convert numpy type to regular Python float
    return float(round(np.clip(fc_score, 0, 9), 1))


def score_lr(features: Dict[str, Any]) -> float:
    """
    Score Lexical Resource based on features
    
    Args:
        features: Extracted speech features
        
    Returns:
        IELTS band score (0-9)
    """
    ttr = features.get("ttr", 0)
    mattr = features.get("mattr", 0)
    
    # TTR scoring
    if ttr < 0.3:
        ttr_score = 4.0
    elif ttr < 0.4:
        ttr_score = 5.0
    elif ttr < 0.5:
        ttr_score = 6.0
    elif ttr < 0.6:
        ttr_score = 7.0
    else:
        ttr_score = 8.0
    
    # MATTR scoring
    if mattr < 0.4:
        mattr_score = 4.0
    elif mattr < 0.5:
        mattr_score = 5.0
    elif mattr < 0.6:
        mattr_score = 6.0
    elif mattr < 0.7:
        mattr_score = 7.0
    else:
        mattr_score = 8.0
    
    # Average of both metrics
    lr_score = (ttr_score + mattr_score) / 2
    
    return round(np.clip(lr_score, 0, 9), 1)


def score_gra(features: Dict[str, Any]) -> float:
    """
    Score Grammatical Range/Accuracy based on features
    
    Args:
        features: Extracted speech features
        
    Returns:
        IELTS band score (0-9)
    """
    grammar_errors = features.get("grammar_errors_per_100_tokens", 0)
    
    # Inverse relationship: fewer errors = higher score
    if grammar_errors > 15:
        gra_score = 4.0
    elif grammar_errors > 12:
        gra_score = 5.0
    elif grammar_errors > 9:
        gra_score = 6.0
    elif grammar_errors > 6:
        gra_score = 7.0
    elif grammar_errors > 3:
        gra_score = 8.0
    else:
        gra_score = 8.5
    
    # Convert numpy type to regular Python float
    return float(round(np.clip(gra_score, 0, 9), 1))


def score_pr(features: Dict[str, Any]) -> float:
    """
    Score Pronunciation based on features
    
    Args:
        features: Extracted speech features
        
    Returns:
        IELTS band score (0-9)
    """
    energy_var = features.get("energy_var", 0.1)
    mean_pause_ms = features.get("mean_pause_ms", 500)
    
    # Energy variability scoring (proxy for pronunciation clarity)
    if energy_var < 0.05:
        energy_score = 6.0
    elif energy_var < 0.1:
        energy_score = 7.0
    elif energy_var < 0.2:
        energy_score = 7.5
    elif energy_var < 0.3:
        energy_score = 8.0
    else:
        energy_score = 8.5
    
    # Pause penalty for pronunciation
    if mean_pause_ms > 800:
        pause_penalty = -1.0
    elif mean_pause_ms > 600:
        pause_penalty = -0.5
    else:
        pause_penalty = 0.0
    
    pr_score = energy_score + pause_penalty
    
    # Convert numpy type to regular Python float
    return float(round(np.clip(pr_score, 0, 9), 1))


def overall_score(scores: Dict[str, float]) -> float:
    """
    Calculate overall IELTS band score
    
    Args:
        scores: Dictionary with FC, LR, GRA, PR scores
        
    Returns:
        Overall band score (0-9)
    """
    if not scores:
        return 0.0
    
    # Calculate mean of all four scores
    overall = np.mean([scores.get(k, 0) for k in ["FC", "LR", "GRA", "PR"]])
    
    # Convert numpy type to regular Python float
    return float(round(overall, 1))


def score_attempt(features: Dict[str, Any]) -> Dict[str, float]:
    """
    Score an attempt across all four IELTS dimensions
    
    Args:
        features: Extracted speech features
        
    Returns:
        Dictionary with FC, LR, GRA, PR scores
    """
    scores = {
        "FC": score_fc(features),
        "LR": score_lr(features),
        "GRA": score_gra(features),
        "PR": score_pr(features)
    }
    
    scores["overall"] = overall_score(scores)
    
    return scores


def get_score_explanation(scores: Dict[str, float], features: Dict[str, Any]) -> str:
    """Get explanation of how scores were calculated"""
    explanations = []
    
    fc = scores.get("FC", 0)
    lr = scores.get("LR", 0)
    gra = scores.get("GRA", 0)
    pr = scores.get("PR", 0)
    
    explanations.append(f"Fluency/Coherence (FC): {fc} - Based on WPM ({features.get('wpm', 0):.1f}), pauses ({features.get('mean_pause_ms', 0):.0f}ms), fillers ({features.get('fillers_per_min', 0):.1f}/min)")
    explanations.append(f"Lexical Resource (LR): {lr} - Based on TTR ({features.get('ttr', 0):.2f}) and MATTR ({features.get('mattr', 0):.2f})")
    explanations.append(f"Grammar (GRA): {gra} - Based on error rate ({features.get('grammar_errors_per_100_tokens', 0):.1f} per 100 tokens)")
    explanations.append(f"Pronunciation (PR): {pr} - Based on energy variability ({features.get('energy_var', 0):.2f}) and pause patterns")
    
    return "\n".join(explanations)
