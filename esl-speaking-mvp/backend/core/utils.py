import re
from typing import List, Dict, Any
from datetime import datetime, timedelta


def format_duration(seconds: int) -> str:
    """Format duration in seconds to MM:SS format"""
    minutes = seconds // 60
    remaining_seconds = seconds % 60
    return f"{minutes:02d}:{remaining_seconds:02d}"


def parse_duration(duration_str: str) -> int:
    """Parse MM:SS format to seconds"""
    try:
        parts = duration_str.split(":")
        if len(parts) == 2:
            minutes = int(parts[0])
            seconds = int(parts[1])
            return minutes * 60 + seconds
        return 0
    except:
        return 0


def calculate_wpm(word_count: int, duration_seconds: float) -> float:
    """Calculate words per minute"""
    if duration_seconds <= 0:
        return 0.0
    return (word_count / duration_seconds) * 60


def clean_transcript(text: str) -> str:
    """Clean and normalize transcript text"""
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text.strip())
    
    # Basic punctuation cleanup
    text = re.sub(r'\s+([,.!?])', r'\1', text)
    
    return text


def get_band_description(score: float) -> str:
    """Get IELTS band description"""
    if score >= 9.0:
        return "Expert User"
    elif score >= 8.0:
        return "Very Good User"
    elif score >= 7.0:
        return "Good User"
    elif score >= 6.0:
        return "Competent User"
    elif score >= 5.0:
        return "Modest User"
    elif score >= 4.0:
        return "Limited User"
    elif score >= 3.0:
        return "Extremely Limited User"
    elif score >= 2.0:
        return "Intermittent User"
    elif score >= 1.0:
        return "Non User"
    else:
        return "Did not attempt"


def get_score_color(score: float) -> str:
    """Get color class for score display"""
    if score >= 7.0:
        return "text-green-600"
    elif score >= 6.0:
        return "text-blue-600"
    elif score >= 5.0:
        return "text-yellow-600"
    else:
        return "text-red-600"


def format_date(date: datetime) -> str:
    """Format date for display"""
    now = datetime.now()
    if date.date() == now.date():
        return "Today"
    elif date.date() == now.date() - timedelta(days=1):
        return "Yesterday"
    else:
        return date.strftime("%b %d, %Y")


def paginate_results(items: List[Any], page: int, size: int) -> Dict[str, Any]:
    """Paginate list of items"""
    total = len(items)
    start_idx = (page - 1) * size
    end_idx = start_idx + size
    
    paginated_items = items[start_idx:end_idx]
    
    return {
        "items": paginated_items,
        "total": total,
        "page": page,
        "size": size,
        "pages": (total + size - 1) // size,
        "has_next": end_idx < total,
        "has_prev": page > 1
    }
