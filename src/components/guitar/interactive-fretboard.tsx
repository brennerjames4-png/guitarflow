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

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const STRING_TUNING = [4, 11, 7, 2, 9, 4]; // E B G D A E (semitone offsets from C)
const NUM_FRETS = 15;

const SCALES: Record<string, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  natural_minor: [0, 2, 3, 5, 7, 8, 10],
  pentatonic_major: [0, 2, 4, 7, 9],
  pentatonic_minor: [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonic_minor: [0, 2, 3, 5, 7, 8, 11],
};

const SCALE_LABELS: Record<string, string> = {
  major: "Major",
  natural_minor: "Natural Minor",
  pentatonic_major: "Pentatonic Major",
  pentatonic_minor: "Pentatonic Minor",
  blues: "Blues",
  dorian: "Dorian",
  mixolydian: "Mixolydian",
  phrygian: "Phrygian",
  harmonic_minor: "Harmonic Minor",
};

export function InteractiveFretboard() {
  const [rootNote, setRootNote] = useState("C");
  const [scale, setScale] = useState("pentatonic_minor");
  const [highlightedNote, setHighlightedNote] = useState<string | null>(null);

  const rootIndex = NOTE_NAMES.indexOf(rootNote);
  const scaleIntervals = SCALES[scale] || [];
  const scaleNotes = useMemo(
    () => scaleIntervals.map((interval) => NOTE_NAMES[(rootIndex + interval) % 12]),
    [rootIndex, scaleIntervals]
  );

  function getNoteAtFret(stringIndex: number, fret: number): string {
    const openNote = STRING_TUNING[stringIndex];
    return NOTE_NAMES[(openNote + fret) % 12];
  }

  function isInScale(note: string): boolean {
    return scaleNotes.includes(note);
  }

  function isRoot(note: string): boolean {
    return note === rootNote;
  }

  const fretMarkers = [3, 5, 7, 9, 12, 15];
  const doubleDots = [12];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interactive Fretboard</CardTitle>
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
            <label className="text-xs text-muted-foreground">Scale</label>
            <Select value={scale} onValueChange={setScale}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SCALE_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-4">
          <div className="min-w-[800px]">
            {/* Fret numbers */}
            <div className="flex">
              <div className="w-10 flex-shrink-0" />
              {Array.from({ length: NUM_FRETS + 1 }).map((_, fret) => (
                <div
                  key={fret}
                  className="flex-1 text-center text-xs text-muted-foreground"
                >
                  {fret === 0 ? "" : fret}
                </div>
              ))}
            </div>

            {/* Strings */}
            {STRING_TUNING.map((_, stringIndex) => (
              <div key={stringIndex} className="flex items-center h-8">
                <div className="w-10 flex-shrink-0 text-xs text-muted-foreground text-right pr-2">
                  {getNoteAtFret(stringIndex, 0)}
                </div>
                {Array.from({ length: NUM_FRETS + 1 }).map((_, fret) => {
                  const note = getNoteAtFret(stringIndex, fret);
                  const inScale = isInScale(note);
                  const root = isRoot(note);
                  const highlighted = highlightedNote === note;

                  return (
                    <div
                      key={fret}
                      className="flex-1 flex items-center justify-center relative border-r border-border/30 cursor-pointer"
                      onMouseEnter={() => setHighlightedNote(note)}
                      onMouseLeave={() => setHighlightedNote(null)}
                    >
                      {/* String line */}
                      <div
                        className="absolute inset-0 flex items-center"
                        style={{ zIndex: 0 }}
                      >
                        <div
                          className="w-full bg-foreground/20"
                          style={{ height: `${1 + (5 - stringIndex) * 0.3}px` }}
                        />
                      </div>

                      {/* Note dot */}
                      {inScale && (
                        <div
                          className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-transform ${
                            root
                              ? "bg-primary text-primary-foreground scale-100"
                              : highlighted
                              ? "bg-primary/60 text-primary-foreground scale-110"
                              : "bg-muted-foreground/70 text-background scale-90"
                          }`}
                        >
                          {note}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Fret markers */}
            <div className="flex mt-1">
              <div className="w-10 flex-shrink-0" />
              {Array.from({ length: NUM_FRETS + 1 }).map((_, fret) => (
                <div
                  key={fret}
                  className="flex-1 flex justify-center"
                >
                  {fretMarkers.includes(fret) && (
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                      {doubleDots.includes(fret) && (
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scale notes legend */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-xs text-muted-foreground">Notes in scale:</span>
          {scaleNotes.map((note) => (
            <span
              key={note}
              className={`text-xs px-2 py-0.5 rounded ${
                note === rootNote
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {note}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
