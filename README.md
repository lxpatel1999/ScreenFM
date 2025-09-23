# ScreenFM - AI Podcast Companion

ScreenFM transforms your screen activity into an AI-powered podcast that follows your context in real-time, creating an entertaining and educational audio companion.

## 🎯 Mission Statement

### Prerequisites
- Node.js 18+ installed
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation & Startup

#### Windows (PowerShell)
```powershell
# Run the setup script
.\install-and-run.ps1
```

#### macOS/Linux (Bash)
```bash
# Make the script executable and run
chmod +x install-and-run.sh
./install-and-run.sh
```

#### Manual Installation
```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will open automatically in your default browser at `http://localhost:5173`

## 🎯 How to Use

1. **Start Recording**: Click the "Start Recording" button to begin monitoring
2. **Simulate Screen Content**: Type or paste text into the textarea to simulate screen activity
3. **Privacy Filtering**: Watch as sensitive information is automatically filtered
4. **AI Podcast Generation**: The AI host generates contextual commentary based on your content
5. **Audio Playback**: Click "Play" to hear the simulated podcast segment

## 🔧 Features Demonstrated

- **Screen Content Simulation**: Mimics periodic screen capture
- **Privacy Protection**: Filters emails, phone numbers, passwords, and other sensitive data
- **AI Commentary**: Generates entertaining, educational podcast-style content
- **Real-time Processing**: Updates every 5 seconds while recording
- **Topic Transition**: Seamlessly switches topics based on screen content

## 🏗️ Technical Architecture

This proof-of-concept demonstrates the core ScreenFM workflow:

```
Screen Content → Privacy Filter → AI Processing → Audio Generation
```

### Core Components:
- **React Frontend**: Modern, responsive interface
- **Privacy Engine**: Pattern-based sensitive data filtering
- **AI Integration**: OpenAI GPT for content generation
- **State Management**: Persistent storage for user preferences

## 🚧 Production Implementation Notes

For a full desktop application, the following components would be added:

### Native Screen Capture
- Windows: Win32 API or Windows.Graphics.Capture
- Cross-platform: Electron with desktopCapturer API
- OCR: Tesseract.js or cloud-based solutions

### Real-time Audio
- OpenAI GPT-4 Real-time API integration
- WebRTC for low-latency audio streaming
- Audio buffer management for smooth playback

### Enhanced Privacy
- Machine learning-based PII detection
- User-configurable sensitivity levels
- Local processing to minimize data transmission

### System Integration
- Background service for continuous monitoring
- System tray controls
- Hot key support for quick controls

## 🔐 Privacy & Security

- All text processing happens locally before AI analysis
- Aggressive filtering removes common PII patterns
- User controls for recording and data handling
- No persistent storage of sensitive screen content

## 🛠️ Development

Built with:
- **React 19** - Modern UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Shadcn/ui** - Component library
- **Vite** - Fast development server

## 📝 License

This is a hackathon proof-of-concept. For production use, ensure compliance with:
- Screen recording permissions
- Privacy regulations (GDPR, CCPA)
- AI service terms of use
- Audio processing requirements