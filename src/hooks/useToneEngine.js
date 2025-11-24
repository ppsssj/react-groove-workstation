// src/hooks/useToneEngine.js
import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";

const STEPS = 16;

export function useToneEngine(tracks, bpm) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);

  const synthsRef = useRef(null);
  const tracksRef = useRef(tracks);
  const loopIdRef = useRef(null);

  useEffect(() => {
    tracksRef.current = tracks;

    if (!synthsRef.current) return;
    const { drum, bass, chord, lead } = synthsRef.current || {};

    tracks.forEach((t) => {
      const vol = t.volume ?? 0;

      if (t.id === "drum" && drum) {
        if (!drum.kick.disposed) drum.kick.volume.value = vol;
        if (!drum.snare.disposed) drum.snare.volume.value = vol;
        if (!drum.hat.disposed) drum.hat.volume.value = vol;
      }
      if (t.id === "bass" && bass && !bass.disposed) {
        bass.volume.value = vol;
      }
      if (t.id === "chord" && chord && !chord.disposed) {
        chord.volume.value = vol;
      }
      if (t.id === "lead" && lead && !lead.disposed) {
        lead.volume.value = vol;
      }
    });
  }, [tracks]);

  useEffect(() => {
    console.log("[Tone] init engine");

    const master = new Tone.Compressor({
      threshold: -24,
      ratio: 3,
      attack: 0.003,
      release: 0.25,
    }).toDestination();

    const reverb = new Tone.Reverb({
      decay: 4,
      wet: 0.3,
    }).connect(master);

    const kick = new Tone.MembraneSynth({
      pitchDecay: 0.02,
      octaves: 4,
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.4 },
    }).connect(master);

    const snare = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0 },
    }).connect(master);

    const hat = new Tone.MetalSynth({
      frequency: 250,
      envelope: { attack: 0.001, decay: 0.1, release: 0.01 },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5,
    }).connect(master);

    const drum = { kick, snare, hat };

    const bass = new Tone.MonoSynth({
      oscillator: { type: "square" },
      filter: { Q: 2, type: "lowpass", rolloff: -24 },
      envelope: { attack: 0.02, decay: 0.2, sustain: 0.6, release: 0.5 },
      filterEnvelope: {
        attack: 0.001,
        decay: 0.12,
        sustain: 0.4,
        release: 0.6,
        baseFrequency: 150,
        octaves: 3,
      },
    }).connect(reverb);

    const chord = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.7, release: 1.4 },
    }).connect(reverb);

    const lead = new Tone.Synth({
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.02, decay: 0.2, sustain: 0.4, release: 0.6 },
    }).connect(reverb);

    synthsRef.current = { drum, bass, chord, lead, master, reverb };
    console.log("[Tone] engine ready", synthsRef.current);

    return () => {
      console.log("[Tone] cleanup engine");
      Tone.Transport.stop();
      Tone.Transport.cancel();
      loopIdRef.current = null;

      synthsRef.current = null;

      kick.dispose();
      snare.dispose();
      hat.dispose();
      bass.dispose();
      chord.dispose();
      lead.dispose();
      reverb.dispose();
      master.dispose();
    };
  }, []);

  useEffect(() => {
    Tone.Transport.bpm.value = bpm;
    console.log("[Tone] BPM set", bpm);
  }, [bpm]);

  const togglePlay = async () => {
    await Tone.start();
    console.log("[Tone] togglePlay clicked. isPlaying(before) =", isPlaying);

    if (!isPlaying) {
      Tone.Transport.cancel();
      Tone.Transport.bpm.value = bpm;

      let step = -1;

      loopIdRef.current = Tone.Transport.scheduleRepeat((time) => {
        step = (step + 1) % STEPS;
        setCurrentStep(step);

        const localTracks = tracksRef.current;
        const synths = synthsRef.current;

        if (!synths) {
          console.log("[Tone] synthsRef is null at step", step);
          return;
        }

        const { drum, bass, chord, lead } = synths;

        localTracks.forEach((track) => {
          if (track.mute) return;
          if (!track.steps[step]) return;

          const inst = track.instrumentType || "default";

          // Drum
          if (track.id === "drum" && drum) {
            if (
              drum.kick.disposed ||
              drum.snare.disposed ||
              drum.hat.disposed
            ) {
              return;
            }

            const isBackbeat = step % 8 === 4;
            if (inst === "acoustic") {
              drum.kick.triggerAttackRelease("C2", "8n", time);
              if (isBackbeat) {
                drum.snare.triggerAttackRelease("16n", time + 0.02);
              }
              drum.hat.triggerAttackRelease("16n", time + 0.01);
            } else if (inst === "electro") {
              drum.kick.triggerAttackRelease("E1", "16n", time);
              if (step % 2 === 0) {
                drum.snare.triggerAttackRelease("16n", time + 0.01);
              }
              drum.hat.triggerAttackRelease("32n", time + 0.02);
            } else {
              drum.kick.triggerAttackRelease("C2", "8n", time);
              if (isBackbeat) {
                drum.snare.triggerAttackRelease("16n", time + 0.02);
              }
            }
          }

          // Bass
          if (track.id === "bass" && bass && !bass.disposed) {
            if (inst === "sub") {
              const pattern = ["C2", "E2", "G1", "A1"];
              const note = pattern[step % pattern.length];
              bass.triggerAttackRelease(note, "8n", time);
            } else if (inst === "pluck") {
              const pattern = ["C3", "D3", "E3", "G2"];
              const note = pattern[step % pattern.length];
              bass.triggerAttackRelease(note, "16n", time);
            } else {
              const pattern = ["C2", "E2", "G1", "A1"];
              const note = pattern[step % pattern.length];
              bass.triggerAttackRelease(note, "8n", time);
            }
          }

          // Chord
          if (track.id === "chord" && chord && !chord.disposed) {
            let chordProgression;

            if (inst === "warm") {
              chordProgression = [
                ["C4", "E4", "G4"],
                ["A3", "C4", "E4"],
                ["F3", "A3", "C4"],
                ["G3", "B3", "D4"],
              ];
            } else if (inst === "keys") {
              chordProgression = [
                ["C4", "G4", "B4"],
                ["D4", "A4", "C5"],
                ["E4", "G4", "C5"],
                ["G3", "D4", "F4"],
              ];
            } else {
              chordProgression = [
                ["C4", "E4", "G4"],
                ["A3", "C4", "E4"],
                ["F3", "A3", "C4"],
                ["G3", "B3", "D4"],
              ];
            }

            const chordIndex = Math.floor(step / 4) % chordProgression.length;
            const notes = chordProgression[chordIndex];
            chord.triggerAttackRelease(notes, "4n", time);
          }

          // Lead
          if (track.id === "lead" && lead && !lead.disposed) {
            let scale;
            let dur = "16n";

            if (inst === "soft") {
              scale = ["C4", "D4", "E4", "G4", "A4", "B4"];
              dur = "16n";
            } else if (inst === "sharp") {
              scale = ["E4", "G4", "A4", "C5", "D5", "E5"];
              dur = "32n";
            } else {
              scale = ["C4", "D4", "E4", "G4", "A4", "B4"];
            }

            const note = scale[(step * 2) % scale.length];
            lead.triggerAttackRelease(note, dur, time);
          }
        });
      }, "16n");

      Tone.Transport.start();
      setIsPlaying(true);
    } else {
      console.log("[Tone] stop Transport");
      Tone.Transport.stop();
      Tone.Transport.cancel();
      loopIdRef.current = null;
      setIsPlaying(false);
      setCurrentStep(-1);
    }
  };

  return {
    isPlaying,
    currentStep,
    togglePlay,
  };
}
