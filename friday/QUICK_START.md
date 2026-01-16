# 🚀 Quick Start - Voice Features

## ⚡ Start Your Enhanced FRIDAY AI

### Step 1: Add Your Gemini API Key
1. Open `friday/friday-ai-backend/.env`
2. Replace `your_gemini_api_key_here` with your actual Gemini API key
3. Get your key from: https://aistudio.google.com/app/apikey

```env
OPENAI_API_KEY=sk-proj-... (already set)
GEMINI_API_KEY=your_actual_gemini_key_here  ← Add this!
PORT=5000
```

### Step 2: Start Backend
```bash
cd c:/Projects/friday/friday-ai-backend
node server.js
```

Wait for:
```
🧠 FRIDAY AI backend running on http://localhost:5000
🔴 WebSocket server ready for Gemini Live
```

### Step 3: Start Frontend (New Terminal)
```bash
cd c:/Projects/friday/friday-ai-frontend
npm start
```

---

## 🎤 How to Use Voice Features

### Voice Typing (Quick & Simple)
1. Look at the **message input box** at the bottom
2. Click the **🎤 Microphone button** (next to Send)
3. Speak your message
4. Click **⏹️ Stop** when done
5. Click **✓ Confirm** to type it out OR **🎤⚠️ Cancel** to discard
6. Edit the text if needed, then Send!

### Live Voice Chat (Full Conversation)
1. Look **below the Arc Reactor** on the left
2. Click the **"📡 LIVE MODE"** button (glowing cyan)
3. Arc Reactor moves to center, layout changes
4. Wait for "Listening…" status
5. Speak naturally (5 seconds per turn)
6. AI responds with voice + text
7. Continues automatically
8. Click Arc Reactor to **pause/resume**
9. Click **"EXIT LIVE MODE"** to end

---

## 🎯 Two Voices, Two Use Cases

| Use This | When You Want To |
|----------|------------------|
| **Voice Typing 🎤** | Type a message quickly without keyboard |
| **Live Chat 📡** | Have a natural back-and-forth conversation |

---

## 💡 Pro Tips

1. **Voice Typing** = Like ChatGPT's voice input - Listen → Type
2. **Live Chat** = Like Gemini Live - Real conversation
3. Both use **OpenAI Whisper** for accurate transcription
4. Live Chat uses **Gemini 2.0** for smart, conversational responses
5. Voice Typing gives you **control** (edit before sending)
6. Live Chat gives you **speed** (instant back-and-forth)

---

## ✅ You're All Set!

Open http://localhost:3000 and enjoy your new voice powers! 🎉

Need help? Check `VOICE_FEATURES.md` for detailed documentation.
