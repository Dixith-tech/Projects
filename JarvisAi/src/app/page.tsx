"use client";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Jarvis() {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string; imageUrl?: string }[]>([]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Voice: Speech-to-Text
  const startListening = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice not supported in this browser. Use Chrome.");
      return;
    }
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = "en-US";

    recognitionRef.current.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join("");
      setInput(transcript);
      sendMessage();  // Auto-send on voice end
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("Voice error:", event.error);
      setIsListening(false);
    };
    recognitionRef.current.onend = () => setIsListening(false);

    setIsListening(true);
    (recognitionRef.current as any).start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      (recognitionRef.current as any).stop();
    }
    setIsListening(false);
  };

  // Voice: Text-to-Speech (Jarvis-like)
  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();
    utterance.voice = voices.find((voice) => 
      voice.name.toLowerCase().includes("david") || 
      voice.name.toLowerCase().includes("guy") ||
      voice.name.toLowerCase().includes("uk")
    ) || voices[0];
    utterance.rate = 0.95;
    utterance.pitch = 0.9;
    setIsSpeaking(true);
    speechSynthesis.speak(utterance);
    utterance.onend = () => setIsSpeaking(false);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user" as const, content: input };
    setMessages((prev) => [...prev, userMsg]);
    const oldInput = input;
    setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });
      const data = await res.json();
      const assistantMsg = { 
        role: "assistant" as const, 
        content: data.response,
        imageUrl: data.imageUrl || undefined
      };
      setMessages((prev) => [...prev, assistantMsg]);
      speak(data.response);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { role: "assistant" as const, content: "Sorry, Jarvis encountered an error. Check console." }]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/30 to-indigo-900 text-white p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 drop-shadow-2xl">
            JARVIS
          </h1>
          <p className="text-xl text-slate-400">Your AI Voice Assistant</p>
        </div>

        <div 
          className="bg-black/40 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border border-white/20 shadow-2xl mb-6 space-y-6 max-h-[60vh] overflow-y-auto"
          ref={messagesEndRef}
        >
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-lg p-6 rounded-3xl shadow-xl backdrop-blur-sm ${
                msg.role === "user" 
                  ? "bg-gradient-to-r from-blue-600/80 to-indigo-600/80 border-blue-500/50" 
                  : "bg-white/10 border-slate-700/50"
              }`}>
                {msg.imageUrl ? (
                  <img 
                    src={msg.imageUrl} 
                    alt="Generated Image" 
                    className="w-full h-64 object-cover rounded-2xl mb-4 shadow-2xl"
                  />
                ) : null}
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {isSpeaking && (
            <div className="flex justify-center">
              <div className="flex items-center gap-3 px-8 py-4 bg-purple-500/30 rounded-2xl border border-purple-500/50">
                <div className="w-6 h-6 bg-purple-400 rounded-full animate-ping"></div>
                <span>Jarvis is speaking...</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 p-4 bg-black/30 backdrop-blur-xl rounded-3xl border border-white/20">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={isListening ? stopListening : startListening}
            className={`p-3 rounded-2xl transition-all ${isListening ? "bg-red-500/50 animate-pulse shadow-lg shadow-red-500/25" : "hover:bg-blue-500/50"}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 7.227a9.012 9.012 0 01-6.863-.517l-4.48 4.48a9 9 0 1012.343-12.743zM19.114 18.364a9 9 0 01-12.728 0M16.463 16.773a9.012 9.012 0 01.517-6.863l4.48 4.48z" />
            </svg>
          </Button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Speak or type: 'Generate Python code for a chatbot' or 'Create image of a futuristic city'"
            className="flex-1 bg-black/50 border-white/30 text-white placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 rounded-2xl px-6 py-4 text-lg"
            autoFocus
          />
          <Button
            onClick={sendMessage}
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-xl shadow-blue-500/25 px-8 rounded-2xl font-semibold transition-all hover:scale-105"
            disabled={!input.trim() || isSpeaking}
          >
            Send
          </Button>
        </div>
        <p className="text-xs md:text-sm text-center text-slate-500 mt-6 opacity-80">
          🔒 Secure • 🌐 Works offline for voice • Click mic for live input (allow mic permission)
        </p>
      </div>
    </div>
  );
}
