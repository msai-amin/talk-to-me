import pytest
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from core.scoring import (
    score_fc, score_lr, score_gra, score_pr, 
    overall_score, score_attempt, get_score_explanation
)


def test_score_fc_fluency():
    """Test FC scoring for fluency (WPM)"""
    # High WPM should score well
    features_high = {"wpm": 150, "mean_pause_ms": 300, "fillers_per_min": 2}
    features_low = {"wpm": 80, "mean_pause_ms": 300, "fillers_per_min": 2}
    
    score_high = score_fc(features_high)
    score_low = score_fc(features_low)
    
    assert score_high > score_low
    assert score_high >= 6.5  # Should be good
    assert score_low <= 7.0   # Allow some tolerance


def test_score_fc_pauses():
    """Test FC scoring for pauses"""
    # Lower pause duration should score better
    features_good = {"wpm": 120, "mean_pause_ms": 200, "fillers_per_min": 2}
    features_bad = {"wpm": 120, "mean_pause_ms": 900, "fillers_per_min": 2}
    
    score_good = score_fc(features_good)
    score_bad = score_fc(features_bad)
    
    assert score_good > score_bad


def test_score_fc_fillers():
    """Test FC scoring for filler words"""
    # Fewer fillers should score better
    features_good = {"wpm": 120, "mean_pause_ms": 300, "fillers_per_min": 1}
    features_bad = {"wpm": 120, "mean_pause_ms": 300, "fillers_per_min": 7}
    
    score_good = score_fc(features_good)
    score_bad = score_fc(features_bad)
    
    assert score_good > score_bad


def test_score_lr_lexical_diversity():
    """Test LR scoring for lexical diversity"""
    # Higher TTR should score better
    features_good = {"ttr": 0.8, "mattr": 0.75}
    features_bad = {"ttr": 0.3, "mattr": 0.35}
    
    score_good = score_lr(features_good)
    score_bad = score_lr(features_bad)
    
    assert score_good > score_bad
    assert score_good >= 7.0  # Should be good
    assert score_bad <= 5.0   # Should be lower


def test_score_gra_grammar_errors():
    """Test GRA scoring for grammar errors"""
    # Fewer errors should score better
    features_good = {"grammar_errors_per_100_tokens": 2}
    features_bad = {"grammar_errors_per_100_tokens": 18}
    
    score_good = score_gra(features_good)
    score_bad = score_gra(features_bad)
    
    assert score_good > score_bad
    assert score_good >= 8.0  # Should be good
    assert score_bad <= 4.0   # Should be lower


def test_score_pr_pronunciation():
    """Test PR scoring for pronunciation"""
    # Higher energy variability should score better (proxy for clarity)
    features_good = {"energy_var": 0.25, "mean_pause_ms": 200}
    features_bad = {"energy_var": 0.05, "mean_pause_ms": 800}
    
    score_good = score_pr(features_good)
    score_bad = score_pr(features_bad)
    
    assert score_good > score_bad


def test_overall_score_calculation():
    """Test overall score calculation"""
    scores = {"FC": 6.5, "LR": 7.0, "GRA": 6.0, "PR": 6.5}
    
    overall = overall_score(scores)
    expected = (6.5 + 7.0 + 6.0 + 6.5) / 4
    
    assert abs(overall - expected) < 0.1
    assert overall == 6.5


def test_score_attempt_complete():
    """Test complete attempt scoring"""
    features = {
        "wpm": 130,
        "mean_pause_ms": 400,
        "fillers_per_min": 3,
        "ttr": 0.6,
        "mattr": 0.65,
        "grammar_errors_per_100_tokens": 5,
        "energy_var": 0.2
    }
    
    scores = score_attempt(features)
    
    assert "FC" in scores
    assert "LR" in scores
    assert "GRA" in scores
    assert "PR" in scores
    assert "overall" in scores
    
    # All scores should be within valid range
    for score in scores.values():
        assert 0 <= score <= 9


def test_score_explanation():
    """Test score explanation generation"""
    scores = {"FC": 6.5, "LR": 7.0, "GRA": 6.0, "PR": 6.5}
    features = {"wpm": 130, "mean_pause_ms": 400, "fillers_per_min": 3}
    
    explanation = get_score_explanation(scores, features)
    
    assert "FC: 6.5" in explanation or "Fluency/Coherence (FC): 6.5" in explanation
    assert "LR: 7.0" in explanation or "Lexical Resource (LR): 7.0" in explanation
    assert "GRA: 6.0" in explanation or "Grammar (GRA): 6.0" in explanation
    assert "PR: 6.5" in explanation or "Pronunciation (PR): 6.5" in explanation
    assert "WPM" in explanation
    assert "pauses" in explanation
    assert "fillers" in explanation


def test_score_bounds():
    """Test that scores are properly bounded"""
    # Test extreme values
    features_extreme = {
        "wpm": 1000,  # Very high
        "mean_pause_ms": 0,  # Very low
        "fillers_per_min": 0,  # Very low
        "ttr": 1.0,  # Perfect
        "mattr": 1.0,  # Perfect
        "grammar_errors_per_100_tokens": 0,  # Perfect
        "energy_var": 1.0  # Very high
    }
    
    scores = score_attempt(features_extreme)
    
    # All scores should be within 0-9 range
    for score in scores.values():
        assert 0 <= score <= 9


if __name__ == "__main__":
    pytest.main([__file__])
