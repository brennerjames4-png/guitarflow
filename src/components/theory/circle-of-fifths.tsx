"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const KEYS = [
  { major: "C", minor: "Am", sharps: 0, flats: 0, angle: -90 },
  { major: "G", minor: "Em", sharps: 1, flats: 0, angle: -60 },
  { major: "D", minor: "Bm", sharps: 2, flats: 0, angle: -30 },
  { major: "A", minor: "F#m", sharps: 3, flats: 0, angle: 0 },
  { major: "E", minor: "C#m", sharps: 4, flats: 0, angle: 30 },
  { major: "B", minor: "G#m", sharps: 5, flats: 0, angle: 60 },
  { major: "F#/Gb", minor: "D#m/Ebm", sharps: 6, flats: 6, angle: 90 },
  { major: "Db", minor: "Bbm", sharps: 0, flats: 5, angle: 120 },
  { major: "Ab", minor: "Fm", sharps: 0, flats: 4, angle: 150 },
  { major: "Eb", minor: "Cm", sharps: 0, flats: 3, angle: 180 },
  { major: "Bb", minor: "Gm", sharps: 0, flats: 2, angle: 210 },
  { major: "F", minor: "Dm", sharps: 0, flats: 1, angle: 240 },
];

export function CircleOfFifths() {
  const [selectedKey, setSelectedKey] = useState<number | null>(null);
  const cx = 200;
  const cy = 200;
  const outerR = 170;
  const innerR = 115;
  const textOuterR = 143;
  const textInnerR = 98;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Circle of Fifths</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <svg viewBox="0 0 400 400" className="w-full max-w-[400px]">
            {/* Background circles */}
            <circle
              cx={cx}
              cy={cy}
              r={outerR}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth="1"
            />
            <circle
              cx={cx}
              cy={cy}
              r={innerR}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth="1"
            />

            {KEYS.map((key, i) => {
              const angle = ((i * 30 - 90) * Math.PI) / 180;
              const isSelected = selectedKey === i;

              // Outer ring (major keys)
              const majorX = cx + textOuterR * Math.cos(angle);
              const majorY = cy + textOuterR * Math.sin(angle);

              // Inner ring (minor keys)
              const minorX = cx + textInnerR * Math.cos(angle);
              const minorY = cy + textInnerR * Math.sin(angle);

              return (
                <g
                  key={i}
                  onClick={() => setSelectedKey(isSelected ? null : i)}
                  className="cursor-pointer"
                >
                  {/* Hit area */}
                  <circle
                    cx={majorX}
                    cy={majorY}
                    r={20}
                    fill={isSelected ? "hsl(var(--primary))" : "transparent"}
                    opacity={isSelected ? 0.2 : 0}
                  />

                  {/* Major key label */}
                  <text
                    x={majorX}
                    y={majorY + 5}
                    textAnchor="middle"
                    className={`text-sm font-bold ${
                      isSelected ? "fill-primary" : "fill-foreground"
                    }`}
                  >
                    {key.major}
                  </text>

                  {/* Minor key label */}
                  <text
                    x={minorX}
                    y={minorY + 4}
                    textAnchor="middle"
                    className={`text-[10px] ${
                      isSelected ? "fill-primary" : "fill-muted-foreground"
                    }`}
                  >
                    {key.minor}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Key details panel */}
          {selectedKey !== null && (
            <div className="space-y-3 text-sm">
              <h3 className="text-lg font-bold text-primary">
                {KEYS[selectedKey].major} Major / {KEYS[selectedKey].minor}
              </h3>
              <div>
                <p className="text-muted-foreground">Key Signature:</p>
                <p className="font-medium">
                  {KEYS[selectedKey].sharps > 0
                    ? `${KEYS[selectedKey].sharps} sharp${KEYS[selectedKey].sharps > 1 ? "s" : ""}`
                    : KEYS[selectedKey].flats > 0
                    ? `${KEYS[selectedKey].flats} flat${KEYS[selectedKey].flats > 1 ? "s" : ""}`
                    : "No sharps or flats"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Relative Minor:</p>
                <p className="font-medium">{KEYS[selectedKey].minor}</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Click on any key to see its details. The outer ring shows major
                keys, and the inner ring shows their relative minor keys.
              </p>
            </div>
          )}

          {selectedKey === null && (
            <div className="text-sm text-muted-foreground">
              <p>
                The Circle of Fifths is a visual representation of the
                relationships between the 12 tones of the chromatic scale.
              </p>
              <p className="mt-2">
                Click on any key to see its details. Moving clockwise adds one
                sharp; moving counter-clockwise adds one flat.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
