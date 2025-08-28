# ESL Speaking Test Coach (MVP) 🎤📚

## What is this project? (Simple Explanation)

This is a **Minimum Viable Product (MVP)** for an ESL Speaking Test Coach. It's designed to help IELTS students practice their speaking skills by:

1. **🎯 Practicing Real IELTS Topics**: Uses actual IELTS Speaking Part 2 cue cards
2. **🎙️ Recording Responses**: Students record themselves speaking for 2 minutes
3. **🤖 Automatic Analysis**: The system analyzes their speech and gives scores
4. **📊 Detailed Feedback**: Provides specific feedback on how to improve
5. **📈 Progress Tracking**: Shows improvement over time

## How does it work? (Simple Explanation)

Think of it like having a **personal speaking tutor** that:
- Gives you a topic to talk about
- Records your answer
- Listens to what you said
- Gives you a score (like IELTS does)
- Tells you what to work on

## Who is this for?

- **IELTS students** preparing for the speaking test
- **ESL learners** who want to practice speaking English
- **Teachers** who want to give students practice opportunities
- **Anyone** who wants to improve their English speaking skills

---

## Technical Details

An IELTS Speaking Part 2 practice platform that provides automatic speech recognition, scoring, and feedback for ESL learners.

## 🎯 Features

- **IELTS Part 2 Cue Cards**: 10 authentic practice topics with bullet points
- **Timed Practice**: 1-minute preparation + 2-minute speaking timer
- **Audio Recording**: Web-based recording with real-time waveform visualization
- **Automatic Transcription**: Whisper-based speech recognition
- **IELTS Scoring**: Four-dimensional scoring (FC, LR, GRA, PR) with rule-based algorithms
- **Detailed Feedback**: Actionable feedback with micro-drills for improvement
- **Progress Tracking**: Trend analysis and performance history
- **Modern UI**: Responsive React interface with Tailwind CSS

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI + SQLAlchemy + PostgreSQL/SQLite
- **ASR**: OpenAI Whisper (local) or faster-whisper
- **Scoring**: Rule-based algorithms with sklearn regressors
- **Feedback**: Local LLM integration with template fallback

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL (optional, SQLite for local dev)

### Local Development

#### 1. Backend Setup

```bash
cd esl-speaking-mvp/backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp ../.env.example ../.env
# Edit .env file as needed

# Initialize database and seed data
python ../scripts/seed_cues.py

# Start FastAPI server
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

#### 2. Frontend Setup

```bash
cd esl-speaking-mvp/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

#### 3. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Docker Setup

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📁 Project Structure

```
esl-speaking-mvp/
├── backend/                 # FastAPI backend
│   ├── core/               # Core business logic
│   │   ├── asr.py         # Speech recognition
│   │   ├── features.py    # Feature extraction
│   │   ├── scoring.py     # IELTS scoring algorithms
│   │   ├── feedback.py    # Feedback generation
│   │   └── ...
│   ├── routers/           # API endpoints
│   ├── tests/             # Unit tests
│   └── app.py             # Main application
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   └── lib/           # Utilities and API client
│   └── ...
├── scripts/                # Database seeding
├── storage/                # Audio file storage
└── docker-compose.yml      # Docker configuration
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | Database connection string | `sqlite:///./esl_speaking.db` |
| `ASR_MODEL_PATH` | Custom Whisper model path | None (uses default) |
| `LLM_BASE_URL` | Local LLM service URL | None (uses template) |
| `STORAGE_DIR` | Audio storage directory | `./storage` |

### ASR Models

The system supports multiple Whisper implementations:

1. **faster-whisper** (recommended): Faster inference, lower memory
2. **openai-whisper**: Original implementation, more accurate
3. **Custom models**: Specify path in `ASR_MODEL_PATH`

### LLM Integration

For enhanced feedback, configure a local LLM service:

```bash
# Using Ollama
ollama pull llama2:7b
ollama serve

# Set in .env
LLM_BASE_URL=http://localhost:11434
```

## 📊 Scoring System

### IELTS Band Scores (0-9)

- **Fluency & Coherence (FC)**: WPM, pauses, filler words
- **Lexical Resource (LR)**: TTR, MATTR, vocabulary diversity
- **Grammar & Accuracy (GRA)**: Error rate, sentence structure
- **Pronunciation (PR)**: Energy consistency, pause patterns

### Feature Extraction

- Words per minute (WPM)
- Mean pause duration
- Filler word frequency
- Lexical diversity (TTR/MATTR)
- Grammar error patterns
- Audio energy analysis

## 🧪 Testing

```bash
cd backend
pytest tests/ -v

# Run specific test files
pytest tests/test_scoring.py -v
pytest tests/test_features.py -v
pytest tests/test_feedback.py -v
```

## 📈 Usage Workflow

1. **Select Topic**: Choose from 10 IELTS Part 2 cue cards
2. **Prepare**: Use 1-minute timer to plan response
3. **Record**: Speak for up to 2 minutes about the topic
4. **Submit**: Upload recording for analysis
5. **Review**: Get transcript, scores, and feedback
6. **Practice**: Use micro-drills to improve skills
7. **Track Progress**: Monitor performance over time

## 🔒 Security & Privacy

- **No Authentication**: MVP single-user system
- **Local Processing**: Audio processed locally (no cloud upload)
- **Data Storage**: Attempts stored in local database
- **Audio Files**: Stored locally in `storage/audio/`

## 🚧 Limitations & Future Work

### Current MVP Limitations

- **IELTS Part 2 Only**: No Part 1 or Part 3 support
- **English Only**: No multi-language support
- **Single User**: No user management or authentication
- **Basic Features**: Simplified grammar and pronunciation analysis

### Planned Enhancements

- **Multi-language Support**: Additional language models
- **Advanced Features**: Phoneme-level pronunciation analysis
- **User Management**: Multi-user support with progress tracking
- **Mobile App**: React Native mobile application
- **AI Coaching**: Personalized learning recommendations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:

1. Check the [API documentation](http://localhost:8000/docs)
2. Review the test files for usage examples
3. Open an issue on GitHub

## 🎓 Academic Use

This tool is designed for educational purposes and IELTS preparation. The scoring algorithms are based on research into IELTS assessment criteria but should not be considered official IELTS scoring.

---

**Built with ❤️ for ESL learners worldwide**
