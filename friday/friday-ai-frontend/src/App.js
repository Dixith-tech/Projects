import { useEffect, useRef, useState } from "react";
import { Mic, Send } from "lucide-react";
import Visualizer from "./components/Visualizer";
import "./styles/FridayUI.css";

export default function App() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "FRIDAY online. Awaiting command." },
  ]);
  const [input, setInput] = useState("");
  const [time, setTime] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [paused, setPaused] = useState(false);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const lastUserMessageRef = useRef(""); // 🔒 prevents duplicate replies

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

  /* ===== AI REPLY (FIXED, SINGLE FIRE) ===== */
  const aiReply = (userText) => {
    if (lastUserMessageRef.current === userText) return;
    lastUserMessageRef.current = userText;

    setTimeout(() => {
      let reply = "Command received. Ready for next instruction.";

      const lower = userText.toLowerCase();
      if (lower.includes("hello") || lower.includes("hi")) {
        reply = "Hello. How can I assist you?";
      }

      setMessages((prev) => [...prev, { role: "ai", text: reply }]);

      if (voiceMode) {
        const utter = new SpeechSynthesisUtterance(reply);
        speechSynthesis.cancel();
        speechSynthesis.speak(utter);
      }
    }, 500);
  };

  /* ===== SEND TEXT ===== */
  const sendText = () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");

    setMessages((prev) => [...prev, { role: "user", text }]);
    aiReply(text);
  };

  /* ===== START VOICE MODE ===== */
  const startVoice = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech recognition not supported");
      return;
    }

    setVoiceMode(true);
    setPaused(false);
    lastUserMessageRef.current = "";

    const rec = new window.webkitSpeechRecognition();
    rec.lang = "en-US";
    rec.continuous = true;

    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);

    rec.onresult = (e) => {
      if (paused) return;
      const text = e.results[e.results.length - 1][0].transcript.trim();
      if (!text) return;

      setMessages((prev) => [...prev, { role: "user", text }]);
      aiReply(text);
    };

    recognitionRef.current = rec;
    rec.start();
  };

  /* ===== ARC CLICK: PAUSE / RESUME ===== */
  const togglePause = () => {
    if (!voiceMode) return;
    setPaused((p) => !p);
  };

  /* ===== EXIT VOICE MODE ===== */
  const exitVoice = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    speechSynthesis.cancel();

    setListening(false);
    setPaused(false);
    setVoiceMode(false);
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
      <div className={`main-area glass ${voiceMode ? "voice-layout" : ""}`}>
        {/* ARC REACTOR */}
        <div
          className={`core-panel ${voiceMode ? "center-core" : "left-core"}`}
          onClick={togglePause}
        >
          <Visualizer active={listening && !paused} />
          <div className="core-text">
            {voiceMode
              ? paused
                ? "Voice paused"
                : listening
                ? "Listening…"
                : "Awaiting command"
              : "Awaiting command"}
          </div>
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
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        </div>
      </div>

      {/* ===== CONTROLS ===== */}
      {!voiceMode && (
        <div className="controls">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendText()}
            placeholder="Speak or type a command..."
          />
          <button className="hud-btn" onClick={startVoice}>
            <Mic size={18} />
          </button>
          <button className="hud-btn" onClick={sendText}>
            <Send size={18} />
          </button>
        </div>
      )}

      {voiceMode && (
        <div className="exit-voice-container">
          <button className="exit-voice-advanced" onClick={exitVoice}>
            EXIT VOICE MODE
          </button>
        </div>
      )}
    </div>
  );
}
