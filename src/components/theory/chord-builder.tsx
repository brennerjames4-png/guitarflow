"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChordDiagram } from "@/components/guitar/chord-diagram";

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const CHORD_TYPES: Record<string, { label: string; intervals: number[]; suffix: string }> = {
  major: { label: "Major", intervals: [0, 4, 7], suffix: "" },
  minor: { label: "Minor", intervals: [0, 3, 7], suffix: "m" },
  "7": { label: "Dominant 7th", intervals: [0, 4, 7, 10], suffix: "7" },
  maj7: { label: "Major 7th", intervals: [0, 4, 7, 11], suffix: "maj7" },
  min7: { label: "Minor 7th", intervals: [0, 3, 7, 10], suffix: "m7" },
  dim: { label: "Diminished", intervals: [0, 3, 6], suffix: "dim" },
  aug: { label: "Augmented", intervals: [0, 4, 8], suffix: "aug" },
  sus2: { label: "Suspended 2nd", intervals: [0, 2, 7], suffix: "sus2" },
  sus4: { label: "Suspended 4th", intervals: [0, 5, 7], suffix: "sus4" },
};

// Common chord voicings for guitar (frets array: -1=muted, 0=open, n=fret)
const CHORD_VOICINGS: Record<string, { frets: number[]; fingers: number[]; startFret?: number }> = {
  "C": { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  "D": { frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
  "E": { frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  "F": { frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1] },
  "G": { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
  "A": { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  "B": { frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], startFret: 2 },
  "Cm": { frets: [-1, 3, 5, 5, 4, 3], fingers: [0, 1, 3, 4, 2, 1], startFret: 3 },
  "Dm": { frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },
  "Em": { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  "Fm": { frets: [1, 3, 3, 1, 1, 1], fingers: [1, 3, 4, 1, 1, 1] },
  "Gm": { frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1], startFret: 3 },
  "Am": { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  "Bm": { frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], startFret: 2 },
};

export function ChordBuilderTool() {
  const [rootNote, setRootNote] = useState("C");
  const [chordType, setChordType] = useState("major");

  const chordInfo = CHORD_TYPES[chordType];
  const chordName = rootNote + chordInfo.suffix;

  const chordNotes = useMemo(() => {
    const rootIndex = NOTE_NAMES.indexOf(rootNote);
    return chordInfo.intervals.map(
      (interval) => NOTE_NAMES[(rootIndex + interval) % 12]
    );
  }, [rootNote, chordInfo]);

  const voicing = CHORD_VOICINGS[chordName];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chord Builder</CardTitle>
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Root Note</label>
            <Select value={rootNote} onValueChange={setRootNote}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NOTE_NAMES.map((note) => (
                  <SelectItem key={note} value={note}>
                    {note}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Chord Type</label>
            <Select value={chordType} onValueChange={setChordType}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CHORD_TYPES).map(([key, type]) => (
                  <SelectItem key={key} value={key}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Chord info */}
          <div className="space-y-4 flex-1">
            <div>
              <h3 className="text-2xl font-bold text-primary">{chordName}</h3>
              <p className="text-sm text-muted-foreground">{chordInfo.label}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Notes:</p>
              <div className="flex gap-2 mt-1">
                {chordNotes.map((note, i) => (
                  <span
                    key={i}
                    className={`px-3 py-1 rounded text-sm font-medium ${
                      i === 0
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Intervals:</p>
              <p className="text-sm font-medium">
                {chordInfo.intervals
                  .map((i) => {
                    const names: Record<number, string> = {
                      0: "R",
                      2: "2",
                      3: "m3",
                      4: "M3",
                      5: "4",
                      6: "b5",
                      7: "5",
                      8: "#5",
                      10: "b7",
                      11: "M7",
                    };
                    return names[i] || `${i}`;
                  })
                  .join(" - ")}
              </p>
            </div>
          </div>

          {/* Chord diagram */}
          {voicing ? (
            <ChordDiagram
              name={chordName}
              frets={voicing.frets}
              fingers={voicing.fingers}
              startFret={voicing.startFret}
            />
          ) : (
            <div className="text-sm text-muted-foreground text-center p-8 border border-dashed border-border rounded-lg">
              <p>Chord diagram not available for this voicing.</p>
              <p className="mt-1">Try common chords like C, G, Am, Em, D.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
