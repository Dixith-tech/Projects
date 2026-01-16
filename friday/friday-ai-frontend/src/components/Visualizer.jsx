import { motion } from "framer-motion";

export default function Visualizer({ active, large }) {
  return (
    <div className={`arc-reactor-wrapper ${large ? "arc-large" : ""}`}>
      <motion.div
        className="arc-ring-outer"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
      />

      <motion.div
        className="arc-ring-energy"
        animate={{
          scale: active ? [1, 1.08, 1] : 1,
          boxShadow: active
            ? "0 0 60px #00BFFF"
            : "0 0 18px #00BFFF",
        }}
        transition={{
          repeat: Infinity,
          duration: active ? 0.8 : 3,
          ease: "easeInOut",
        }}
      />

      <svg viewBox="0 0 100 100" className="arc-triangle">
        <polygon
          points="50,14 86,82 14,82"
          fill="rgba(0,191,255,0.12)"
          stroke="#00BFFF"
          strokeWidth="3"
        />
        <polygon
          points="50,30 70,70 30,70"
          fill="#00BFFF"
          opacity="0.9"
        />
      </svg>
    </div>
  );
}
