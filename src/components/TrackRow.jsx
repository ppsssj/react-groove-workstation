// src/components/TrackRow.jsx
import React from "react";

const STEPS = 16;

function getInstrumentOptions(trackId) {
  switch (trackId) {
    case "drum":
      return [
        { value: "acoustic", label: "Acoustic" },
        { value: "electro", label: "Electro" },
      ];
    case "bass":
      return [
        { value: "sub", label: "Sub" },
        { value: "pluck", label: "Pluck" },
      ];
    case "chord":
      return [
        { value: "warm", label: "Warm Pad" },
        { value: "keys", label: "Keys" },
      ];
    case "lead":
      return [
        { value: "soft", label: "Soft" },
        { value: "sharp", label: "Sharp" },
      ];
    default:
      return [{ value: "default", label: "Default" }];
  }
}

function TrackRow({
  track,
  currentStep,
  onToggleStep,
  onToggleMute,
  onChangeVolume,
  onRandomizeTrack,
  onClearTrack,
  onChangeInstrument,
}) {
  const options = getInstrumentOptions(track.id);
  const instrumentValue =
    track.instrumentType || options[0]?.value || "default";

  return (
    <div className="grid-row">
      <div className="grid-track-label-cell">
        <div className="track-label-left">
          <span
            className="track-dot"
            style={{ backgroundColor: track.color }}
          />
          <span className="track-label">{track.label}</span>
        </div>
        <div className="track-controls">
          {/* 🔹 악기 선택 */}
          <select
            className="instrument-select"
            value={instrumentValue}
            onChange={(e) =>
              onChangeInstrument(track.id, e.target.value)
            }
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* 패턴 툴 */}
          <button
            className="mini-btn"
            onClick={() => onRandomizeTrack(track.id)}
          >
            Rnd
          </button>
          <button
            className="mini-btn"
            onClick={() => onClearTrack(track.id)}
          >
            Clr
          </button>

          <button
            className={
              "mute-btn " + (track.mute ? "mute-btn--active" : "")
            }
            onClick={() => onToggleMute(track.id)}
          >
            M
          </button>
          <div className="track-vol">
            <span className="track-vol-label">Vol</span>
            <input
              type="range"
              min="-24"
              max="6"
              value={track.volume}
              onChange={(e) => onChangeVolume(track.id, e.target.value)}
            />
          </div>
        </div>
      </div>

      {Array.from({ length: STEPS }).map((_, si) => {
        const active = track.steps[si];
        const isCurrent = currentStep === si;
        return (
          <button
            key={si}
            className={[
              "step-cell",
              active ? "step-cell--active" : "",
              isCurrent ? "step-cell--current" : "",
            ].join(" ")}
            onClick={() => onToggleStep(track.id, si)}
          />
        );
      })}
    </div>
  );
}

export default TrackRow;
