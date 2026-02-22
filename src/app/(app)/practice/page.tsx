"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Brain } from "lucide-react";
import { AudioEngine, type AudioAnalysisData } from "@/lib/audio/audio-engine";

interface PracticeResult {
  durationSeconds: number;
  pitchData: { note: string; cents: number; time: number }[];
  avgVolume: number;
}

export default function PracticePage() {
  const [isRecording, setIsRecording] = useState(false);
  const [currentData, setCurrentData] = useState<AudioAnalysisData | null>(null);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const engineRef = useRef<AudioEngine | null>(null);
  const startTimeRef = useRef<number>(0);
  const pitchHistoryRef = useRef<{ note: string; cents: number; time: number }[]>([]);
  const volumeSumRef = useRef<number>(0);
  const volumeCountRef = useRef<number>(0);

  const handleAudioData = useCallback((data: AudioAnalysisData) => {
    setCurrentData(data);
    if (data.noteName !== "-") {
      pitchHistoryRef.current.push({
        note: data.noteName,
        cents: data.centsOff,
        time: Date.now() - startTimeRef.current,
      });
    }
    volumeSumRef.current += data.volume;
    volumeCountRef.current += 1;
  }, []);

  async function startRecording() {
    try {
      const engine = new AudioEngine();
      await engine.start(handleAudioData);
      engineRef.current = engine;
      startTimeRef.current = Date.now();
      pitchHistoryRef.current = [];
      volumeSumRef.current = 0;
      volumeCountRef.current = 0;
      setIsRecording(true);
      setResult(null);
      setFeedback(null);
    } catch {
      alert("Could not access microphone. Please allow microphone access.");
    }
  }

  function stopRecording() {
    engineRef.current?.stop();
    engineRef.current = null;
    setIsRecording(false);

    const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
    const practiceResult: PracticeResult = {
      durationSeconds: duration,
      pitchData: pitchHistoryRef.current,
      avgVolume: volumeCountRef.current > 0
        ? volumeSumRef.current / volumeCountRef.current
        : 0,
    };
    setResult(practiceResult);
    savePractice(practiceResult);
  }

  async function savePractice(practiceResult: PracticeResult) {
    try {
      await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          durationSeconds: practiceResult.durationSeconds,
          score: null,
          audioAnalysis: {
            pitchCount: practiceResult.pitchData.length,
            avgVolume: practiceResult.avgVolume,
            uniqueNotes: [...new Set(practiceResult.pitchData.map((p) => p.note))],
          },
        }),
      });
    } catch {
      // Silently fail — don't block the user
    }
  }

  async function requestFeedback() {
    if (!result) return;
    setLoadingFeedback(true);

    try {
      const res = await fetch("/api/ai-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          practiceData: {
            durationSeconds: result.durationSeconds,
            pitchCount: result.pitchData.length,
            uniqueNotes: [...new Set(result.pitchData.map((p) => p.note))],
            avgVolume: result.avgVolume,
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setFeedback(data.feedback);
      } else {
        setFeedback("Unable to generate feedback at this time. Keep practicing!");
      }
    } catch {
      setFeedback("Unable to generate feedback at this time. Keep practicing!");
    } finally {
      setLoadingFeedback(false);
    }
  }

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Free Practice</h1>
        <p className="text-muted-foreground mt-1">
          Play freely and get AI feedback on your performance.
        </p>
      </div>

      {/* Real-time display */}
      <Card>
        <CardContent className="py-8">
          <div className="text-center space-y-4">
            {/* Current note */}
            <div>
              <span
                className={`text-6xl font-bold ${
                  isRecording && currentData?.noteName !== "-"
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {isRecording ? currentData?.noteName || "-" : "-"}
              </span>
              {isRecording && currentData?.octave ? (
                <span className="text-xl text-muted-foreground ml-1">
                  {currentData.octave}
                </span>
              ) : null}
            </div>

            {/* Cents display */}
            {isRecording && currentData && currentData.noteName !== "-" && (
              <p className="text-sm text-muted-foreground">
                {currentData.centsOff > 0 ? "+" : ""}
                {currentData.centsOff} cents · {currentData.pitch.toFixed(1)} Hz
              </p>
            )}

            {/* Volume meter */}
            {isRecording && (
              <div className="max-w-xs mx-auto">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary/60 rounded-full transition-all duration-100"
                    style={{ width: `${(currentData?.volume || 0) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Duration */}
            {isRecording && (
              <PracticeTimer startTime={startTimeRef.current} />
            )}

            {/* Notes played count */}
            {isRecording && (
              <p className="text-sm text-muted-foreground">
                {pitchHistoryRef.current.length} notes detected
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        {!isRecording ? (
          <Button size="lg" onClick={startRecording} className="gap-2">
            <Mic className="h-5 w-5" />
            Start Practice
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={stopRecording}
            variant="destructive"
            className="gap-2"
          >
            <MicOff className="h-5 w-5" />
            Stop Practice
          </Button>
        )}
      </div>

      {/* Results */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Practice Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{result.durationSeconds}s</p>
                <p className="text-xs text-muted-foreground">Duration</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{result.pitchData.length}</p>
                <p className="text-xs text-muted-foreground">Notes Detected</p>
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {[...new Set(result.pitchData.map((p) => p.note))].length}
                </p>
                <p className="text-xs text-muted-foreground">Unique Notes</p>
              </div>
            </div>

            {/* Notes played */}
            <div>
              <p className="text-sm text-muted-foreground mb-2">Notes played:</p>
              <div className="flex flex-wrap gap-1.5">
                {[...new Set(result.pitchData.map((p) => p.note))].map((note) => (
                  <Badge key={note} variant="secondary">
                    {note}
                  </Badge>
                ))}
              </div>
            </div>

            {/* AI Feedback */}
            {!feedback && (
              <Button
                onClick={requestFeedback}
                disabled={loadingFeedback}
                className="w-full"
                variant="outline"
              >
                <Brain className="mr-2 h-4 w-4" />
                {loadingFeedback ? "Analyzing..." : "Get AI Feedback"}
              </Button>
            )}

            {feedback && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="h-5 w-5 text-primary" />
                  <h4 className="font-semibold">AI Feedback</h4>
                </div>
                <div className="text-sm whitespace-pre-wrap">{feedback}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function PracticeTimer({ startTime }: { startTime: number }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.round((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  return (
    <p className="text-lg font-mono text-muted-foreground">
      {minutes.toString().padStart(2, "0")}:{seconds.toString().padStart(2, "0")}
    </p>
  );
}
