"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mic, MicOff } from "lucide-react";
import { AudioEngine, type AudioAnalysisData } from "@/lib/audio/audio-engine";

const TUNINGS: Record<string, { name: string; notes: { name: string; octave: number; freq: number }[] }> = {
  standard: {
    name: "Standard (EADGBE)",
    notes: [
      { name: "E", octave: 2, freq: 82.41 },
      { name: "A", octave: 2, freq: 110.0 },
      { name: "D", octave: 3, freq: 146.83 },
      { name: "G", octave: 3, freq: 196.0 },
      { name: "B", octave: 3, freq: 246.94 },
      { name: "E", octave: 4, freq: 329.63 },
    ],
  },
  drop_d: {
    name: "Drop D (DADGBE)",
    notes: [
      { name: "D", octave: 2, freq: 73.42 },
      { name: "A", octave: 2, freq: 110.0 },
      { name: "D", octave: 3, freq: 146.83 },
      { name: "G", octave: 3, freq: 196.0 },
      { name: "B", octave: 3, freq: 246.94 },
      { name: "E", octave: 4, freq: 329.63 },
    ],
  },
  open_g: {
    name: "Open G (DGDGBD)",
    notes: [
      { name: "D", octave: 2, freq: 73.42 },
      { name: "G", octave: 2, freq: 98.0 },
      { name: "D", octave: 3, freq: 146.83 },
      { name: "G", octave: 3, freq: 196.0 },
      { name: "B", octave: 3, freq: 246.94 },
      { name: "D", octave: 4, freq: 293.66 },
    ],
  },
  dadgad: {
    name: "DADGAD",
    notes: [
      { name: "D", octave: 2, freq: 73.42 },
      { name: "A", octave: 2, freq: 110.0 },
      { name: "D", octave: 3, freq: 146.83 },
      { name: "G", octave: 3, freq: 196.0 },
      { name: "A", octave: 3, freq: 220.0 },
      { name: "D", octave: 4, freq: 293.66 },
    ],
  },
};

export default function TunerPage() {
  const [isListening, setIsListening] = useState(false);
  const [currentData, setCurrentData] = useState<AudioAnalysisData | null>(null);
  const [tuning, setTuning] = useState("standard");
  const [selectedString, setSelectedString] = useState<number | null>(null);
  const engineRef = useRef<AudioEngine | null>(null);

  const handleAudioData = useCallback((data: AudioAnalysisData) => {
    setCurrentData(data);
  }, []);

  async function toggleListening() {
    if (isListening) {
      engineRef.current?.stop();
      engineRef.current = null;
      setIsListening(false);
      setCurrentData(null);
    } else {
      try {
        const engine = new AudioEngine();
        await engine.start(handleAudioData);
        engineRef.current = engine;
        setIsListening(true);
      } catch {
        alert("Could not access microphone. Please allow microphone access.");
      }
    }
  }

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  const currentTuning = TUNINGS[tuning];
  const targetNote = selectedString !== null ? currentTuning.notes[selectedString] : null;

  // Determine how close the detected pitch is to the target
  let tuneStatus: "flat" | "sharp" | "in_tune" | "none" = "none";
  let centsDisplay = 0;

  if (currentData && currentData.noteName !== "-" && targetNote) {
    centsDisplay = currentData.centsOff;
    if (
      currentData.noteName === targetNote.name &&
      Math.abs(currentData.centsOff) <= 5
    ) {
      tuneStatus = "in_tune";
    } else if (currentData.centsOff < -5) {
      tuneStatus = "flat";
    } else if (currentData.centsOff > 5) {
      tuneStatus = "sharp";
    }
  } else if (currentData && currentData.noteName !== "-") {
    centsDisplay = currentData.centsOff;
    if (Math.abs(currentData.centsOff) <= 5) {
      tuneStatus = "in_tune";
    } else if (currentData.centsOff < 0) {
      tuneStatus = "flat";
    } else {
      tuneStatus = "sharp";
    }
  }

  const statusColor =
    tuneStatus === "in_tune"
      ? "text-emerald-400"
      : tuneStatus === "flat" || tuneStatus === "sharp"
      ? Math.abs(centsDisplay) > 20
        ? "text-red-400"
        : "text-amber-400"
      : "text-muted-foreground";

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Guitar Tuner</h1>
        <p className="text-muted-foreground mt-1">
          Play a string and watch the tuner guide you to the right pitch.
        </p>
      </div>

      {/* Tuning selector */}
      <div className="flex items-center gap-4">
        <label className="text-sm text-muted-foreground">Tuning:</label>
        <Select value={tuning} onValueChange={setTuning}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(TUNINGS).map(([key, t]) => (
              <SelectItem key={key} value={key}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* String selector */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Select a String</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 justify-center">
            {currentTuning.notes.map((note, i) => (
              <button
                key={i}
                onClick={() => setSelectedString(selectedString === i ? null : i)}
                className={`w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center transition-all ${
                  selectedString === i
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <span className="text-lg font-bold">{note.name}</span>
                <span className="text-[10px] text-muted-foreground">{note.octave}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center mt-3">
            String {currentTuning.notes.length} (thinnest) to String 1 (thickest)
          </p>
        </CardContent>
      </Card>

      {/* Main tuner display */}
      <Card>
        <CardContent className="py-8">
          <div className="text-center space-y-6">
            {/* Note display */}
            <div>
              <span className={`text-7xl font-bold ${statusColor}`}>
                {currentData?.noteName || "-"}
              </span>
              {currentData?.octave ? (
                <span className="text-2xl text-muted-foreground ml-1">
                  {currentData.octave}
                </span>
              ) : null}
            </div>

            {/* Cents indicator */}
            <div className="relative h-8 max-w-sm mx-auto">
              {/* Scale bar */}
              <div className="absolute inset-x-0 top-1/2 h-1 bg-muted rounded -translate-y-1/2" />
              <div className="absolute left-1/2 top-0 w-0.5 h-full bg-primary -translate-x-1/2" />

              {/* Needle */}
              {currentData && currentData.noteName !== "-" && (
                <div
                  className="absolute top-0 h-full w-1 rounded transition-all duration-100"
                  style={{
                    left: `${50 + Math.max(-50, Math.min(50, centsDisplay))}%`,
                    backgroundColor:
                      tuneStatus === "in_tune"
                        ? "hsl(var(--success))"
                        : Math.abs(centsDisplay) > 20
                        ? "hsl(var(--destructive))"
                        : "hsl(var(--warning))",
                    transform: "translateX(-50%)",
                  }}
                />
              )}

              {/* Labels */}
              <span className="absolute left-0 -bottom-5 text-xs text-muted-foreground">
                Flat
              </span>
              <span className="absolute right-0 -bottom-5 text-xs text-muted-foreground">
                Sharp
              </span>
            </div>

            {/* Status text */}
            <p className={`text-lg font-medium ${statusColor} mt-8`}>
              {!isListening
                ? "Press the button to start tuning"
                : !currentData || currentData.noteName === "-"
                ? "Play a string..."
                : tuneStatus === "in_tune"
                ? "In Tune!"
                : tuneStatus === "flat"
                ? `${Math.abs(centsDisplay)} cents flat — tune up`
                : `${Math.abs(centsDisplay)} cents sharp — tune down`}
            </p>

            {/* Frequency display */}
            {currentData && currentData.pitch > 0 && (
              <p className="text-sm text-muted-foreground">
                {currentData.pitch.toFixed(1)} Hz
              </p>
            )}

            {/* Volume indicator */}
            {isListening && (
              <div className="max-w-xs mx-auto">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary/60 rounded-full transition-all duration-100"
                    style={{ width: `${(currentData?.volume || 0) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Input level</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Mic toggle */}
      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={toggleListening}
          variant={isListening ? "destructive" : "default"}
          className="gap-2"
        >
          {isListening ? (
            <>
              <MicOff className="h-5 w-5" />
              Stop Tuner
            </>
          ) : (
            <>
              <Mic className="h-5 w-5" />
              Start Tuner
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
