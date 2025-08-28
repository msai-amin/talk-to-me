import os
import uuid
from pathlib import Path
from typing import Optional
from .config import settings


class AudioStorage:
    """Manages audio file storage"""
    
    def __init__(self):
        self.storage_dir = Path(settings.STORAGE_DIR) / "audio"
        self.storage_dir.mkdir(parents=True, exist_ok=True)
    
    def save_audio(self, audio_data: bytes, file_extension: str = "wav") -> str:
        """
        Save audio data to storage
        
        Args:
            audio_data: Audio file bytes
            file_extension: File extension (wav, webm, mp3)
            
        Returns:
            Filename of saved file
        """
        # Generate unique filename
        filename = f"{uuid.uuid4()}.{file_extension}"
        file_path = self.storage_dir / filename
        
        # Save file
        with open(file_path, "wb") as f:
            f.write(audio_data)
        
        return filename
    
    def get_audio_path(self, filename: str) -> Optional[Path]:
        """
        Get full path to audio file
        
        Args:
            filename: Audio filename
            
        Returns:
            Full path to audio file or None if not found
        """
        full_path = self.storage_dir / filename
        
        if full_path.exists():
            return full_path
        return None
    
    def delete_audio(self, filename: str) -> bool:
        """
        Delete audio file
        
        Args:
            filename: Audio filename
            
        Returns:
            True if deleted, False if not found
        """
        full_path = self.storage_dir / filename
        if full_path.exists():
            full_path.unlink()
            return True
        return False
    
    def get_storage_info(self) -> dict:
        """Get storage information"""
        total_files = len(list(self.storage_dir.glob("*")))
        total_size = sum(f.stat().st_size for f in self.storage_dir.glob("*") if f.is_file())
        
        return {
            "total_files": total_files,
            "total_size_bytes": total_size,
            "storage_path": str(self.storage_dir)
        }


# Global storage instance
audio_storage = AudioStorage()
