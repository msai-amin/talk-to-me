import pytest
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from core.feedback import (
    template_feedback, generate_feedback, validate_feedback
)


def test_template_feedback_structure():
    """Test that template feedback has correct structure"""
    transcript = "This is a test transcript for feedback generation"
    features = {"wpm": 120, "fillers_per_min": 2}
    scores = {"FC": 6.5, "LR": 7.0, "GRA": 6.0, "PR": 6.5, "overall": 6.5}
    
    feedback = template_feedback(transcript, features, scores)
    
    # Check word limit
    word_count = len(feedback.split())
    assert word_count <= 180
    
    # Check structure requirements
    assert "FC:" in feedback
    assert "LR:" in feedback
    assert "GRA:" in feedback
    assert "PR:" in feedback
    assert "Micro-drills:" in feedback
    assert "1." in feedback
    assert "2." in feedback
    assert "3." in feedback


def test_template_feedback_score_variations():
    """Test template feedback for different score levels"""
    transcript = "Test transcript"
    features = {"wpm": 100}
    
    # High scores
    scores_high = {"FC": 8.0, "LR": 8.5, "GRA": 7.5, "PR": 8.0, "overall": 8.0}
    feedback_high = template_feedback(transcript, features, scores_high)
    
    # Low scores
    scores_low = {"FC": 4.5, "LR": 4.0, "GRA": 5.0, "PR": 4.5, "overall": 4.5}
    feedback_low = template_feedback(transcript, features, scores_low)
    
    # Feedback should be different
    assert feedback_high != feedback_low
    
    # High scores should mention "Good" or "Strong"
    assert any(word in feedback_high.lower() for word in ["good", "strong"])
    
    # Low scores should mention improvement areas
    assert any(word in feedback_low.lower() for word in ["work on", "focus", "practice"])


def test_template_feedback_word_limit():
    """Test that template feedback respects word limit"""
    transcript = "This is a test transcript for feedback generation with many words to ensure we can test the word limit properly"
    features = {"wpm": 120, "fillers_per_min": 2, "ttr": 0.6, "grammar_errors_per_100_tokens": 5, "energy_var": 0.2}
    scores = {"FC": 6.5, "LR": 7.0, "GRA": 6.0, "PR": 6.5, "overall": 6.5}
    
    feedback = template_feedback(transcript, features, scores)
    word_count = len(feedback.split())
    
    assert word_count <= 180
    assert word_count > 50  # Should have substantial content


def test_feedback_validation():
    """Test feedback validation"""
    # Valid feedback
    valid_feedback = """Good performance with room for improvement.

FC: Work on speaking pace and reducing pauses
LR: Expand word variety and avoid repetition
GRA: Focus on sentence structure and verb forms
PR: Practice word stress and intonation

Micro-drills:
1. Record yourself reading a paragraph and analyze your pace consistency.
2. Practice speaking for 2 minutes on familiar topics to build fluency.
3. Listen to native speakers and shadow their pronunciation patterns."""
    
    validation = validate_feedback(valid_feedback)
    
    assert validation["within_word_limit"] == True
    assert validation["has_all_dimensions"] == True
    assert validation["has_micro_drills"] == True
    assert validation["is_valid"] == True
    
    # Invalid feedback (too long)
    long_feedback = "This is a very long feedback that exceeds the word limit " * 20
    validation_long = validate_feedback(long_feedback)
    
    assert validation_long["within_word_limit"] == False
    assert validation_long["is_valid"] == False
    
    # Invalid feedback (missing dimensions)
    incomplete_feedback = "This feedback is missing required elements."
    validation_incomplete = validate_feedback(incomplete_feedback)
    
    assert validation_incomplete["has_all_dimensions"] == False
    assert validation_incomplete["has_micro_drills"] == False
    assert validation_incomplete["is_valid"] == False


def test_feedback_word_count():
    """Test feedback word counting"""
    feedback = "This is a test feedback with exactly ten words in it."
    validation = validate_feedback(feedback)
    
    assert validation["word_count"] == 11  # "This is a test feedback with exactly ten words in it." = 11 words
    assert validation["within_word_limit"] == True


def test_template_feedback_consistency():
    """Test that template feedback is deterministic"""
    transcript = "Test transcript"
    features = {"wpm": 120}
    scores = {"FC": 6.5, "LR": 7.0, "GRA": 6.0, "PR": 6.5, "overall": 6.5}
    
    feedback1 = template_feedback(transcript, features, scores)
    feedback2 = template_feedback(transcript, features, scores)
    
    # Should be identical
    assert feedback1 == feedback2


def test_feedback_micro_drills():
    """Test that micro-drills are actionable and specific"""
    transcript = "Test transcript"
    features = {"wpm": 120}
    scores = {"FC": 6.5, "LR": 7.0, "GRA": 6.0, "PR": 6.5, "overall": 6.5}
    
    feedback = template_feedback(transcript, features, scores)
    
    # Check that drills are numbered and actionable
    assert "1." in feedback
    assert "2." in feedback
    assert "3." in feedback
    
    # Check that drills contain action words
    action_words = ["record", "practice", "listen", "analyze", "shadow"]
    drill_section = feedback.split("Micro-drills:")[1]
    
    # At least one drill should contain an action word
    assert any(word in drill_section.lower() for word in action_words)


if __name__ == "__main__":
    pytest.main([__file__])
