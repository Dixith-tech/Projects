import { useEffect, useRef } from "react";

export default function ChatInterface({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="chat-window">
      {messages.map((msg, i) => (
        <div
          key={i}
          className={`chat-row ${msg.role === "user" ? "right" : "left"}`}
        >
          <div className={`chat-bubble ${msg.role}`}>
            {msg.text}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
