import { useEffect, useRef, useState } from "react";
import { Mic, Send, Copy, Check, Radio, MicOff, Square } from "lucide-react";
import Visualizer from "./components/Visualizer";
import "./styles/FridayUI.css";

/* ===== CODE BLOCK COMPONENT ===== */
function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="code-block-container">
      <div className="code-block-header">
        <span className="code-language">{language || "code"}</span>
        <button
          className={`copy-button ${copied ? "copied" : ""}`}
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check size={12} /> Copied!
            </>
          ) : (
            <>
              <Copy size={12} /> Copy
            </>
          )}
        </button>
      </div>
      <div className="code-block">
        <pre>{code}</pre>
      </div>
    </div>
  );
}

/* ===== MESSAGE RENDERER ===== */
function MessageContent({ text }) {
  // Parse text and extract code blocks
  const parseContent = (content) => {
    const parts = [];
    const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push({
          type: "text",
          content: content.slice(lastIndex, match.index),
        });
      }
      // Add code block
      parts.push({
        type: "code",
        language: match[1] || "code",
        content: match[2].trim(),
      });
      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push({
        type: "text",
        content: content.slice(lastIndex),
      });
    }

    return parts.length > 0 ? parts : [{ type: "text", content }];
  };

  const parts = parseContent(text);

  return (
    <div className="message-content">
      {parts.map((part, index) =>
        part.type === "code" ? (
          <CodeBlock key={index} language={part.language} code={part.content} />
        ) : (
          <span key={index}>{part.content}</span>
        )
      )}
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "FRIDAY online. Awaiting command." },
  ]);
  const [input, setInput] = useState("");
  const [time, setTime] = useState("");
  
  // Voice typing states (Whisper - for message input)
  const [voiceTyping, setVoiceTyping] = useState(false);
  const [voiceTypingRecording, setVoiceTypingRecording] = useState(false);
  
  // Live voice chat states (Gemini Live)
  const [liveMode, setLiveMode] = useState(false);
  const [liveListening, setLiveListening] = useState(false);
  const [livePaused, setLivePaused] = useState(false);

  const chatEndRef = useRef(null);
  const lastUserMessageRef = useRef("");
  
  // Voice typing refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  
  // Live mode refs
  const wsRef = useRef(null);
  const liveMediaRecorderRef = useRef(null);
  const liveAudioChunksRef = useRef([]);

  /* ===== CLOCK ===== */
  useEffect(() => {
    const t = setInterval(() => {
      setTime(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    }, 1000);
    return () => clearInterval(t);
  }, []);

  /* ===== AUTOSCROLL ===== */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ===== AI REPLY (CONNECTED TO BACKEND) ===== */
  const aiReply = async (userText) => {
    if (lastUserMessageRef.current === userText) return;
    lastUserMessageRef.current = userText;

    try {
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      const data = await response.json();
      const reply = data.reply || "Command received. Ready for next instruction.";

      setMessages((prev) => [...prev, { role: "ai", text: reply }]);
    } catch (error) {
      console.error("Error calling AI:", error);
      const errorReply = "Connection to AI backend failed. Please ensure the server is running.";
      setMessages((prev) => [...prev, { role: "ai", text: errorReply }]);
    }
  };

  /* ===== SEND TEXT ===== */
  const sendText = () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");

    setMessages((prev) => [...prev, { role: "user", text }]);
    aiReply(text);
  };

  /* ========= VOICE TYPING (WHISPER) - Listen then Type ========= */
  const startVoiceTyping = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      
      setVoiceTyping(true);
      setVoiceTypingRecording(true);
    } catch (error) {
      console.error("Microphone access error:", error);
      setMessages((prev) => [...prev, { 
        role: "ai", 
        text: "Microphone access denied. Please allow microphone access." 
      }]);
    }
  };

  const stopVoiceTyping = () => {
    if (mediaRecorderRef.current && voiceTypingRecording) {
      mediaRecorderRef.current.stop();
      setVoiceTypingRecording(false);
    }
  };

  const confirmVoiceTyping = async () => {
    if (audioChunksRef.current.length === 0) {
      setVoiceTyping(false);
      return;
    }

    try {
      // Create audio blob
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      
      // Send to backend for Whisper transcription
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch('http://localhost:5000/whisper', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (data.text) {
        setInput(data.text);
      }

      setVoiceTyping(false);
      audioChunksRef.current = [];
    } catch (error) {
      console.error("Transcription error:", error);
      setMessages((prev) => [...prev, { 
        role: "ai", 
        text: "Voice transcription failed. Please try again." 
      }]);
      setVoiceTyping(false);
    }
  };

  const cancelVoiceTyping = () => {
    if (mediaRecorderRef.current && voiceTypingRecording) {
      mediaRecorderRef.current.stop();
    }
    audioChunksRef.current = [];
    setVoiceTyping(false);
    setVoiceTypingRecording(false);
  };

  /* ========= GEMINI LIVE MODE ========= */
  const startLiveMode = async () => {
    try {
      // Connect to WebSocket
      const ws = new WebSocket('ws://localhost:5000');
      
      ws.onopen = () => {
        console.log('Connected to Gemini Live');
        ws.send(JSON.stringify({ type: 'init' }));
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'ready') {
          setLiveMode(true);
          startLiveListening();
        } else if (data.type === 'transcription') {
          setMessages((prev) => [...prev, { role: "user", text: data.text }]);
        } else if (data.type === 'response') {
          setMessages((prev) => [...prev, { role: "ai", text: data.text }]);
          
          // Speak the response
          const utter = new SpeechSynthesisUtterance(data.text);
          speechSynthesis.cancel();
          speechSynthesis.speak(utter);
          
          // Continue listening after response
          if (!livePaused) {
            setTimeout(() => startLiveListening(), 500);
          }
        } else if (data.type === 'error') {
          console.error('WebSocket error:', data.message);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setMessages((prev) => [...prev, { 
          role: "ai", 
          text: "Connection to Gemini Live failed. Please check the server." 
        }]);
      };

      ws.onclose = () => {
        console.log('Disconnected from Gemini Live');
        setLiveMode(false);
        setLiveListening(false);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("Failed to start live mode:", error);
    }
  };

  const startLiveListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      liveAudioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          liveAudioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        
        // Send audio to backend
        if (liveAudioChunksRef.current.length > 0 && wsRef.current) {
          const audioBlob = new Blob(liveAudioChunksRef.current, { type: 'audio/webm' });
          const reader = new FileReader();
          
          reader.onloadend = () => {
            const base64Audio = reader.result.split(',')[1];
            wsRef.current.send(JSON.stringify({
              type: 'audio',
              audio: base64Audio
            }));
          };
          
          reader.readAsDataURL(audioBlob);
        }
        
        liveAudioChunksRef.current = [];
        setLiveListening(false);
      };

      liveMediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      
      setLiveListening(true);
      
      // Auto-stop after 5 seconds
      setTimeout(() => {
        if (liveMediaRecorderRef.current && liveMediaRecorderRef.current.state === 'recording') {
          liveMediaRecorderRef.current.stop();
        }
      }, 5000);
      
    } catch (error) {
      console.error("Microphone access error:", error);
    }
  };

  const toggleLivePause = () => {
    if (!liveMode) return;
    
    const newPaused = !livePaused;
    setLivePaused(newPaused);
    
    if (newPaused) {
      // Pause: Stop listening
      if (liveMediaRecorderRef.current && liveMediaRecorderRef.current.state === 'recording') {
        liveMediaRecorderRef.current.stop();
      }
      setLiveListening(false);
    } else {
      // Resume: Start listening
      startLiveListening();
    }
  };

  const exitLiveMode = () => {
    if (liveMediaRecorderRef.current && liveMediaRecorderRef.current.state === 'recording') {
      liveMediaRecorderRef.current.stop();
    }
    
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    speechSynthesis.cancel();
    
    setLiveMode(false);
    setLiveListening(false);
    setLivePaused(false);
  };

  return (
    <div className="friday-shell">
      {/* ===== TOP BAR ===== */}
      <div className="top-bar glass">
        <span className="top-left">FRIDAY AI · ONLINE</span>
        <span className="top-center">{time}</span>
        <span className="top-right">CPU 54% | MEM 49% | 91ms</span>
      </div>

      {/* ===== MAIN ===== */}
      <div className={`main-area glass ${liveMode ? "voice-layout" : ""}`}>
        {/* ARC REACTOR */}
        <div
          className={`core-panel ${liveMode ? "center-core" : "left-core"}`}
          onClick={liveMode ? toggleLivePause : null}
          style={{ cursor: liveMode ? 'pointer' : 'default' }}
        >
          <Visualizer active={liveListening && !livePaused} />
          <div className="core-text">
            {liveMode
              ? livePaused
                ? "Voice paused"
                : liveListening
                ? "Listening…"
                : "Processing…"
              : "Awaiting command"}
          </div>
          
          {/* LIVE MODE BUTTON - Below Arc Reactor */}
          {!liveMode && (
            <button className="live-mode-btn" onClick={startLiveMode}>
              <Radio size={16} />
              <span>LIVE MODE</span>
            </button>
          )}
        </div>

        {/* CHAT */}
        <div className="chat-panel right-chat">
          <div className="chat-window">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`chat-row ${m.role === "user" ? "right" : "left"}`}
              >
                <div className={`chat-bubble ${m.role}`}>
                  <MessageContent text={m.text} />
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        </div>
      </div>

      {/* ===== CONTROLS ===== */}
      {!liveMode && (
        <div className="controls">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendText()}
            placeholder="Speak or type a command..."
            disabled={voiceTyping}
          />
          
          {/* VOICE TYPING BUTTON */}
          {!voiceTyping ? (
            <button className="hud-btn" onClick={startVoiceTyping} title="Voice Typing">
              <Mic size={18} />
            </button>
          ) : (
            <>
              {voiceTypingRecording && (
                <button className="hud-btn recording" onClick={stopVoiceTyping} title="Stop Recording">
                  <Square size={18} />
                </button>
              )}
              {!voiceTypingRecording && (
                <>
                  <button className="hud-btn confirm" onClick={confirmVoiceTyping} title="Confirm">
                    <Check size={18} />
                  </button>
                  <button className="hud-btn cancel" onClick={cancelVoiceTyping} title="Cancel">
                    <MicOff size={18} />
                  </button>
                </>
              )}
            </>
          )}

          {!voiceTyping && (
            <button className="hud-btn" onClick={sendText}>
              <Send size={18} />
            </button>
          )}
        </div>
      )}

      {liveMode && (
        <div className="exit-voice-container">
          <button className="exit-voice-advanced" onClick={exitLiveMode}>
            EXIT LIVE MODE
          </button>
        </div>
      )}
    </div>
  );
}
