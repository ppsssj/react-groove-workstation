// src/components/TransportBar.jsx
import React from "react";

function TransportBar({ bpm, onChangeBpm, isPlaying, onTogglePlay }) {
  return (
    <div className="controls">
      <div className="bpm-control">
        <span>BPM</span>
        <input
          type="range"
          min="60"
          max="160"
          value={bpm}
          onChange={(e) => onChangeBpm(Number(e.target.value))}
        />
        <span className="bpm-value">{bpm}</span>
      </div>
      <button onClick={onTogglePlay}>
        {isPlaying ? "■ Stop" : "▶ Play"}
      </button>
    </div>
  );
}

export default TransportBar;
