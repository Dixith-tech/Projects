import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import multer from "multer";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import fs from "fs";

dotenv.config();

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({ dest: "uploads/" });

/* ========= OPENAI (ONE TIME ONLY) ========= */
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/* ========= GOOGLE GEMINI ========= */
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/* ========= CHAT API ========= */
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are FRIDAY, a futuristic AI assistant inspired by Iron Man. Be concise, intelligent, and helpful.",
        },
        { role: "user", content: message },
      ],
    });

    res.json({
      reply: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI processing failed" });
  }
});

/* ========= WHISPER API FOR VOICE TYPING ========= */
app.post("/whisper", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    // Read the audio file
    const audioFilePath = req.file.path;
    
    // Send to OpenAI Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(audioFilePath),
      model: "whisper-1",
    });

    // Clean up uploaded file
    fs.unlinkSync(audioFilePath);

    res.json({
      text: transcription.text,
    });
  } catch (error) {
    console.error("Whisper error:", error);
    res.status(500).json({ error: "Transcription failed" });
  }
});

/* ========= GEMINI LIVE WEBSOCKET ========= */
wss.on("connection", (ws) => {
  console.log("🔴 Gemini Live WebSocket connected");
  
  let model;
  let chat;
  
  ws.on("message", async (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === "init") {
        // Initialize Gemini model
        model = genAI.getGenerativeModel({ 
          model: "gemini-2.0-flash-exp",
          systemInstruction: "You are FRIDAY, a futuristic AI assistant inspired by Iron Man. Be concise, intelligent, and helpful. Keep responses brief for voice conversation."
        });
        chat = model.startChat({
          history: [],
        });
        ws.send(JSON.stringify({ type: "ready" }));
        
      } else if (data.type === "audio") {
        // Handle audio input (base64)
        // First transcribe with Whisper
        const audioBuffer = Buffer.from(data.audio, "base64");
        const tempPath = `uploads/temp_${Date.now()}.webm`;
        fs.writeFileSync(tempPath, audioBuffer);
        
        const transcription = await openai.audio.transcriptions.create({
          file: fs.createReadStream(tempPath),
          model: "whisper-1",
        });
        
        fs.unlinkSync(tempPath);
        
        // Send transcription back
        ws.send(JSON.stringify({ 
          type: "transcription", 
          text: transcription.text 
        }));
        
        // Get Gemini response
        const result = await chat.sendMessage(transcription.text);
        const response = result.response.text();
        
        ws.send(JSON.stringify({ 
          type: "response", 
          text: response 
        }));
        
      } else if (data.type === "text") {
        // Handle text input
        const result = await chat.sendMessage(data.text);
        const response = result.response.text();
        
        ws.send(JSON.stringify({ 
          type: "response", 
          text: response 
        }));
      }
    } catch (error) {
      console.error("WebSocket error:", error);
      ws.send(JSON.stringify({ 
        type: "error", 
        message: "Processing failed" 
      }));
    }
  });
  
  ws.on("close", () => {
    console.log("🔴 Gemini Live WebSocket disconnected");
  });
});

/* ========= START SERVER (LAST LINE) ========= */
server.listen(5000, () => {
  console.log("🧠 FRIDAY AI backend running on http://localhost:5000");
  console.log("🔴 WebSocket server ready for Gemini Live");
});
