// src/App.js
import React, { useState } from "react";
import "./App.css";
import { useToneEngine } from "./hooks/useToneEngine";
import Sequencer from "./components/Sequencer";
import TransportBar from "./components/TransportBar";      // ✅

const STEPS = 16;

const TRACK_CONFIGS = [
  { id: "drum", label: "Drum", color: "#f97316", defaultInstrument: "acoustic" },
  { id: "bass", label: "Bass", color: "#22c55e", defaultInstrument: "sub" },
  { id: "chord", label: "Chord", color: "#eab308", defaultInstrument: "warm" },
  { id: "lead", label: "Lead", color: "#6366f1", defaultInstrument: "soft" },
];

// 트랙 타입별 랜덤 on 비율
function getRandomFillProbability(trackId) {
  switch (trackId) {
    case "drum":
      return 0.45;
    case "bass":
      return 0.3;
    case "chord":
      return 0.22;
    case "lead":
      return 0.25;
    default:
      return 0.25;
  }
}

function App() {
  const [tracks, setTracks] = useState(
    TRACK_CONFIGS.map((t) => ({
      ...t,
      steps: Array(STEPS).fill(false),
      mute: false,
      volume: 0,
      instrumentType: t.defaultInstrument || "default",
    }))
  );
  const [bpm, setBpm] = useState(105);

  const { isPlaying, currentStep, togglePlay } = useToneEngine(tracks, bpm);

  const handleToggleStep = (trackId, stepIndex) => {
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id !== trackId) return t;
        const newSteps = [...t.steps];
        newSteps[stepIndex] = !newSteps[stepIndex];
        return { ...t, steps: newSteps };
      })
    );
  };

  const handleToggleMute = (trackId) => {
    setTracks((prev) =>
      prev.map((t) =>
        t.id === trackId ? { ...t, mute: !t.mute } : t
      )
    );
  };

  const handleChangeVolume = (trackId, volume) => {
    const vol = Number(volume);
    setTracks((prev) =>
      prev.map((t) =>
        t.id === trackId ? { ...t, volume: vol } : t
      )
    );
  };

  // 🔹 트랙별 악기 타입 변경
  const handleChangeInstrument = (trackId, instrumentType) => {
    setTracks((prev) =>
      prev.map((t) =>
        t.id === trackId ? { ...t, instrumentType } : t
      )
    );
  };

  // 🔹 특정 트랙만 랜덤 패턴 생성
  const handleRandomizeTrack = (trackId) => {
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id !== trackId) return t;
        const p = getRandomFillProbability(trackId);
        const steps = Array(STEPS)
          .fill(false)
          .map(() => Math.random() < p);
        return { ...t, steps };
      })
    );
  };

  // 🔹 특정 트랙 패턴 비우기
  const handleClearTrack = (trackId) => {
    setTracks((prev) =>
      prev.map((t) =>
        t.id === trackId
          ? { ...t, steps: Array(STEPS).fill(false) }
          : t
      )
    );
  };

  const handleRandomizeAll = () => {
    setTracks((prev) =>
      prev.map((t) => {
        const p = getRandomFillProbability(t.id);
        const steps = Array(STEPS)
          .fill(false)
          .map(() => Math.random() < p);
        return { ...t, steps };
      })
    );
  };

  const handleClearAll = () => {
    setTracks((prev) =>
      prev.map((t) => ({
        ...t,
        steps: Array(STEPS).fill(false),
      }))
    );
  };

  return (
    <div className="app-root">
      <div className="app-card">
        <header className="app-header">
          <div className="title-block">
            <h1>Tone.js Groove Workstation</h1>
            <p>4트랙 · 16스텝 · Drum / Bass / Chord / Lead 시퀀서</p>
          </div>
          <TransportBar
            bpm={bpm}
            onChangeBpm={setBpm}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
          />
        </header>

        {/* 전체 패턴 툴 (선택) */}
        <div className="pattern-tools">
          <button onClick={handleRandomizeAll}>Rnd All</button>
          <button onClick={handleClearAll}>Clear All</button>
        </div>

        <Sequencer
          tracks={tracks}
          currentStep={currentStep}
          onToggleStep={handleToggleStep}
          onToggleMute={handleToggleMute}
          onChangeVolume={handleChangeVolume}
          onRandomizeTrack={handleRandomizeTrack}
          onClearTrack={handleClearTrack}
          onChangeInstrument={handleChangeInstrument}  // 🔹 추가
        />

        <footer className="app-footer">
          <p>
            • 트랙별로 악기 타입을 바꾸고, Rnd/Clr 버튼으로 패턴을 실험해볼 수 있습니다. <br />
            • 나중에 이 상태를 JSON으로 저장해서 “프로젝트” 개념으로 확장할 수 있습니다.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
