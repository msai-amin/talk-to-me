from fastapi import APIRouter, UploadFile, File, HTTPException
from core.schemas import ASRResponse
from core.asr import asr_service
from core.storage import audio_storage

router = APIRouter()


@router.post("/asr", response_model=ASRResponse)
async def transcribe_audio(audio_file: UploadFile = File(...)):
    """Transcribe uploaded audio file"""
    
    # Validate file type
    if not audio_file.content_type or not audio_file.content_type.startswith('audio/'):
        raise HTTPException(status_code=400, detail="File must be an audio file")
    
    try:
        # Read audio data
        audio_data = await audio_file.read()
        
        # Determine file extension
        file_extension = audio_file.filename.split('.')[-1] if audio_file.filename else 'wav'
        
        # Save audio temporarily for processing
        temp_path = audio_storage.save_audio(audio_data, file_extension)
        full_path = audio_storage.get_audio_path(temp_path)
        
        if not full_path:
            raise HTTPException(status_code=500, detail="Failed to save audio file")
        
        # Transcribe
        transcript, duration_sec = asr_service.transcribe(str(full_path))
        
        # Clean up temp file
        audio_storage.delete_audio(temp_path)
        
        return ASRResponse(
            transcript=transcript,
            duration_sec=int(duration_sec)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")
