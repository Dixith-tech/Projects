# FRIDAY AI - Voice Features Documentation

## Overview
FRIDAY AI now includes **two types of voice functionality**:

1. **Voice Typing (Whisper)** - For message input (listen → transcribe → type)
2. **Live Voice Chat (Gemini Live)** - For real-time voice conversations

---

## 🎤 Voice Typing (OpenAI Whisper)

### Location
- **Voice Typing button** is located in the message input box (next to Send button)
- Represented by a **Microphone icon**

### How It Works
1. Click the **Mic button** to start recording
2. Speak your message (recording indicator shows red pulsing animation)
3. Click the **Stop button (Square icon)** when finished
4. Choose:
   - **Confirm (✓)** - Transcribes audio and types it into the input box
   - **Cancel (Mic Off)** - Discards the recording

### Features
- Uses **OpenAI Whisper** for accurate speech-to-text
- Works like ChatGPT's voice typing
- **Listen → Transcribe → Type** workflow
- Text appears in input box after transcription
- You can edit the text before sending

---

## 🔴 Live Voice Chat (Gemini Live)

### Location
- **LIVE MODE button** is positioned **below the Arc Reactor**
- Represented by a **Radio icon** with "LIVE MODE" text
- Styled with glowing cyan theme

### How It Works
1. Click **LIVE MODE** button below Arc Reactor
2. Arc Reactor moves to center, chat moves to right
3. Speak when you see "Listening…" status
4. Audio is automatically captured (5-second chunks)
5. Your speech is transcribed and sent to Gemini
6. Gemini's response appears in chat and is spoken aloud
7. System automatically continues listening for your next input

### Features
- Uses **OpenAI Whisper** for transcription
- Uses **Gemini 2.0 Flash** for AI responses
- Real-time voice conversation experience
- Text-to-Speech for AI responses
- Arc Reactor animates when listening
- Click Arc Reactor to **pause/resume** conversation
- Click **EXIT LIVE MODE** to end session

---

## 🎨 UI Layout

### Normal Mode (Text Chat)
```
[Top Bar - Status]
[Arc Reactor] [Chat Window]
[Input Box] [🎤 Voice] [📤 Send]
    ↓
[LIVE MODE Button]
```

### Live Mode (Voice Chat)
```
[Top Bar - Status]
      [Arc Reactor - Center]
          (Click to Pause/Resume)
      [LIVE MODE Button]
                    [Chat Window - Right]

[EXIT LIVE MODE - Bottom Center]
```

---

## 🔧 Setup Instructions

### 1. Backend Setup
```bash
cd friday/friday-ai-backend
npm install
```

### 2. Configure API Keys
Edit `friday-ai-backend/.env`:
```env
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

**Get API Keys:**
- OpenAI: https://platform.openai.com/api-keys
- Gemini: https://aistudio.google.com/app/apikey

### 3. Start Backend Server
```bash
cd friday/friday-ai-backend
node server.js
```

Expected output:
```
🧠 FRIDAY AI backend running on http://localhost:5000
🔴 WebSocket server ready for Gemini Live
```

### 4. Start Frontend
```bash
cd friday/friday-ai-frontend
npm start
```

---

## 🎯 Key Differences

| Feature | Voice Typing | Live Voice Chat |
|---------|-------------|-----------------|
| **Button Location** | Message input box | Below Arc Reactor |
| **Icon** | Microphone (🎤) | Radio (📡) |
| **Workflow** | Click → Record → Stop → Confirm | Continuous conversation |
| **Transcription** | Whisper | Whisper |
| **AI Response** | GPT-4o-mini (text) | Gemini 2.0 (text + voice) |
| **Use Case** | Quick voice-to-text | Real-time voice chat |
| **Layout Change** | No | Yes (Arc center, chat right) |

---

## 🚀 Usage Tips

### Voice Typing
- Perfect for typing long messages
- Edit transcribed text before sending
- Cancel if transcription is incorrect
- Works completely offline after recording

### Live Voice Chat
- Speak clearly and naturally
- Wait for AI response before speaking again
- Click Arc Reactor to pause if needed
- Auto-listens in 5-second chunks
- Full conversation history in chat

---

## 🛠️ Technical Details

### Backend APIs
1. **POST /chat** - Regular text chat (GPT-4o-mini)
2. **POST /whisper** - Voice transcription (Whisper)
3. **WebSocket ws://localhost:5000** - Live voice chat (Gemini)

### Audio Format
- **Format:** WebM
- **Codec:** Opus
- **Sample Rate:** 48kHz
- **Channels:** Mono

### Browser Requirements
- Chrome, Edge, or any Chromium-based browser
- Microphone access permission required
- WebSocket support required

---

## 📝 Notes

1. **Microphone Permission**: Browser will ask for microphone access on first use
2. **API Keys Required**: Both OpenAI and Gemini keys needed for full functionality
3. **Voice Typing**: Works with OpenAI Whisper only
4. **Live Chat**: Uses Whisper for STT + Gemini for responses
5. **Uploads Folder**: Automatically created in backend for temporary audio files

---

## 🐛 Troubleshooting

### "Microphone access denied"
- Allow microphone permission in browser settings
- Check system microphone settings

### "Connection failed"
- Ensure backend server is running on port 5000
- Check API keys in .env file

### "Transcription failed"
- Verify OpenAI API key is valid
- Check audio format is supported (WebM)

### "Live mode not working"
- Verify Gemini API key is configured
- Check WebSocket connection in browser console
- Ensure no firewall blocking port 5000

---

## 🎉 Enjoy Your Enhanced FRIDAY AI!

Both voice features are designed to give you the flexibility to interact with FRIDAY AI in the way that suits your needs best:
- **Voice Typing** for precision and editing
- **Live Voice Chat** for natural conversations

Choose the right tool for the right moment! 🚀
