// src/components/Sequencer.jsx
import React from "react";
import TrackRow from "./TrackRow";

const STEPS = 16;

function Sequencer({
  tracks,
  currentStep,
  onToggleStep,
  onToggleMute,
  onChangeVolume,
  onRandomizeTrack,
  onClearTrack,
  onChangeInstrument,
}) {
  return (
    <main className="grid">
      {/* 헤더: 스텝 인덱스 */}
      <div className="grid-header-row">
        <div className="grid-track-label-cell grid-track-label-cell--header">
          Track
        </div>
        {Array.from({ length: STEPS }).map((_, i) => (
          <div
            key={i}
            className={
              "grid-step-index " +
              (currentStep === i ? "grid-step-index--active" : "")
            }
          >
            {i + 1}
          </div>
        ))}
      </div>

      {/* 트랙별 행 */}
      {tracks.map((track) => (
        <TrackRow
          key={track.id}
          track={track}
          currentStep={currentStep}
          onToggleStep={onToggleStep}
          onToggleMute={onToggleMute}
          onChangeVolume={onChangeVolume}
          onRandomizeTrack={onRandomizeTrack}
          onClearTrack={onClearTrack}
          onChangeInstrument={onChangeInstrument}
        />
      ))}
    </main>
  );
}

export default Sequencer;
