import requests
from typing import Dict, Any
from .config import settings


def llm_feedback(transcript: str, features: Dict[str, Any], scores: Dict[str, float]) -> str:
    """
    Generate feedback using local LLM if available
    
    Args:
        transcript: Speech transcript
        features: Extracted features
        scores: IELTS band scores
        
    Returns:
        Generated feedback text
    """
    if not settings.LLM_BASE_URL:
        return template_feedback(transcript, features, scores)
    
    system_prompt = """You are an IELTS Speaking Part 2 examiner and coach. You will **never** invent numeric scores. You **must** use the provided `scores` and `features`. Keep total response under 180 words. Structure:

* One-sentence overall summary.
* Four bullets: `FC`, `LR`, `GRA`, `PR`, each with a brief justification tied to evidence (e.g., WPM, pauses, fillers, TTR).
* Three numbered micro-drills that are concrete and 1–2 sentences each.
  Use friendly, concise language. Do not copy IELTS rubric text verbatim; paraphrase. Avoid generic advice; make it specific to the transcript and features."""

    user_payload = {
        "transcript": transcript,
        "features": features,
        "scores": scores,
        "constraints": {"max_words": 180}
    }
    
    try:
        response = requests.post(
            f"{settings.LLM_BASE_URL}/v1/chat/completions",
            json={
                "model": "local-model",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": str(user_payload)}
                ],
                "max_tokens": 300,
                "temperature": 0.7
            },
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            feedback = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            if feedback and len(feedback.split()) <= 180:
                return feedback
        
    except Exception as e:
        print(f"Warning: LLM feedback failed: {e}")
    
    # Fallback to template
    return template_feedback(transcript, features, scores)


def template_feedback(transcript: str, features: Dict[str, Any], scores: Dict[str, float]) -> str:
    """
    Generate deterministic template feedback
    
    Args:
        transcript: Speech transcript
        features: Extracted features
        scores: IELTS band scores
        
    Returns:
        Template feedback text
    """
    overall = scores.get("overall", 0)
    fc = scores.get("FC", 0)
    lr = scores.get("LR", 0)
    gra = scores.get("GRA", 0)
    pr = scores.get("PR", 0)
    
    # Overall summary
    if overall >= 7.0:
        summary = "Strong performance with good command of English across all areas."
    elif overall >= 6.0:
        summary = "Good performance with room for improvement in specific areas."
    elif overall >= 5.0:
        summary = "Adequate performance with several areas needing attention."
    else:
        summary = "Performance below target level with significant improvement needed."
    
    # Dimension-specific feedback
    fc_feedback = f"FC: {'Good fluency' if fc >= 6.5 else 'Work on speaking pace and reducing pauses'}"
    lr_feedback = f"LR: {'Rich vocabulary' if lr >= 6.5 else 'Expand word variety and avoid repetition'}"
    gra_feedback = f"GRA: {'Accurate grammar' if gra >= 6.5 else 'Focus on sentence structure and verb forms'}"
    pr_feedback = f"PR: {'Clear pronunciation' if pr >= 6.5 else 'Practice word stress and intonation'}"
    
    # Micro-drills
    drills = [
        "Record yourself reading a paragraph and analyze your pace consistency.",
        "Practice speaking for 2 minutes on familiar topics to build fluency.",
        "Listen to native speakers and shadow their pronunciation patterns."
    ]
    
    # Compile feedback
    feedback_parts = [
        summary,
        "",
        fc_feedback,
        lr_feedback,
        gra_feedback,
        pr_feedback,
        "",
        "Micro-drills:",
        f"1. {drills[0]}",
        f"2. {drills[1]}",
        f"3. {drills[2]}"
    ]
    
    return "\n".join(feedback_parts)


def generate_feedback(transcript: str, features: Dict[str, Any], scores: Dict[str, float]) -> str:
    """
    Generate feedback using available backend (LLM or template)
    
    Args:
        transcript: Speech transcript
        features: Extracted features
        scores: IELTS band scores
        
    Returns:
        Generated feedback text
    """
    # Try LLM first, fallback to template
    return llm_feedback(transcript, features, scores)


def validate_feedback(feedback: str) -> Dict[str, Any]:
    """
    Validate feedback meets requirements
    
    Args:
        feedback: Generated feedback text
        
    Returns:
        Validation results
    """
    words = feedback.split()
    word_count = len(words)
    
    # Check word limit
    within_limit = word_count <= 180
    
    # Check structure requirements
    has_fc = "FC:" in feedback
    has_lr = "LR:" in feedback
    has_gra = "GRA:" in feedback
    has_pr = "PR:" in feedback
    
    # Check for micro-drills
    has_drills = any(f"{i}." in feedback for i in range(1, 4))
    
    return {
        "within_word_limit": within_limit,
        "word_count": word_count,
        "has_all_dimensions": all([has_fc, has_lr, has_gra, has_pr]),
        "has_micro_drills": has_drills,
        "is_valid": within_limit and all([has_fc, has_lr, has_gra, has_pr]) and has_drills
    }
