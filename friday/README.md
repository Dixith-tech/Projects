# FRIDAY AI Chatbot

A futuristic AI assistant inspired by Iron Man's FRIDAY, featuring voice commands and a sleek UI.

## ✨ Features

- 💬 **Text Chat** - Type commands and get AI responses
- 🎤 **Voice Mode** - Speak naturally using Web Speech API (Chrome/Edge)
- 🎨 **Iron Man UI** - Arc reactor visualization with glassmorphic design
- 🔊 **Voice Responses** - AI speaks back in voice mode
- 📋 **Code Blocks** - Syntax highlighting with copy button

## 🚀 Quick Start

### 1. Setup Backend

```bash
cd friday-ai-backend
npm install
```

Create `.env` file:
```env
OPENAI_API_KEY=your_api_key_here
```

Start backend:
```bash
npm start
```

### 2. Setup Frontend

```bash
cd friday-ai-frontend
npm install
npm start
```

App will open at `http://localhost:3000`

## 🎮 How to Use

### Text Mode
1. Type your message in the input box
2. Press Enter or click Send
3. AI responds instantly

### Voice Mode
1. Click the microphone button 🎤
2. Arc reactor centers, chat moves to right
3. Speak your command naturally
4. AI responds with text and voice
5. Click arc reactor to pause/resume
6. Click "EXIT VOICE MODE" to exit

## 🔧 Requirements

- **Node.js** 14+
- **OpenAI API Key** - Get from https://platform.openai.com/
- **Chrome or Edge** - For voice recognition (Web Speech API)

## 📁 Project Structure

```
friday/
├── friday-ai-backend/     # Express server with OpenAI
│   ├── server.js          # Main backend logic
│   └── .env              # API keys (create this)
└── friday-ai-frontend/    # React app
    ├── src/
    │   ├── App.js        # Main component
    │   ├── components/   # Visualizer component
    │   └── styles/       # CSS files
    └── public/           # Static assets
```

## 🎯 Tech Stack

- **Frontend**: React, Tailwind CSS, Lucide Icons
- **Backend**: Express.js, OpenAI GPT-4
- **Voice**: Web Speech API (browser built-in)
- **UI**: Custom glassmorphic design

## 💡 Tips

- Voice recognition works best in quiet environments
- Speak clearly and pause between commands
- The arc reactor glows when listening
- Chat history scrolls automatically

## 🐛 Troubleshooting

**Voice not working?**
- Use Chrome or Edge browser
- Allow microphone permissions
- Check if Web Speech API is enabled

**Backend errors?**
- Verify `.env` file has valid OpenAI API key
- Ensure backend is running on port 5000
- Check API quota at OpenAI dashboard

**Chat not responding?**
- Verify backend is running
- Check browser console for errors
- Ensure CORS is not blocking requests

---

Made with 💙 by the arc reactor
