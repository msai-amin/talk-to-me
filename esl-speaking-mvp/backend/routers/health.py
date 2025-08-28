from fastapi import APIRouter
from core.schemas import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(status="ok")

@router.get("/health/detailed")
async def detailed_health_check():
    """Detailed health check with service status"""
    from core.asr import asr_service
    from core.storage import audio_storage
    
    # Check ASR service
    asr_status = "ok" if asr_service.model else "error"
    
    # Check storage
    storage_info = audio_storage.get_storage_info()
    
    return {
        "status": "ok",
        "asr_service": asr_status,
        "storage": storage_info,
        "whisper_model_loaded": asr_service.model is not None
    }
