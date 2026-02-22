"use client";

interface ChordDiagramProps {
  name: string;
  frets: number[]; // 6 values: -1 = muted, 0 = open, 1-24 = fret number
  fingers?: number[]; // finger numbers for each string
  startFret?: number;
}

export function ChordDiagram({
  name,
  frets,
  fingers,
  startFret = 1,
}: ChordDiagramProps) {
  const numFrets = 5;
  const numStrings = 6;
  const width = 120;
  const height = 160;
  const padTop = 30;
  const padLeft = 20;
  const padRight = 10;
  const fretSpacing = (height - padTop - 20) / numFrets;
  const stringSpacing = (width - padLeft - padRight) / (numStrings - 1);

  return (
    <div className="flex flex-col items-center">
      <span className="text-sm font-bold mb-1">{name}</span>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        className="text-foreground"
      >
        {/* Nut or fret position indicator */}
        {startFret === 1 ? (
          <rect
            x={padLeft}
            y={padTop}
            width={stringSpacing * (numStrings - 1)}
            height={3}
            fill="currentColor"
          />
        ) : (
          <text
            x={padLeft - 12}
            y={padTop + fretSpacing / 2 + 4}
            fontSize="10"
            fill="currentColor"
            textAnchor="middle"
          >
            {startFret}
          </text>
        )}

        {/* Fret lines */}
        {Array.from({ length: numFrets + 1 }).map((_, i) => (
          <line
            key={`fret-${i}`}
            x1={padLeft}
            y1={padTop + i * fretSpacing}
            x2={padLeft + stringSpacing * (numStrings - 1)}
            y2={padTop + i * fretSpacing}
            stroke="currentColor"
            strokeWidth={i === 0 && startFret === 1 ? 0 : 1}
            strokeOpacity={0.3}
          />
        ))}

        {/* String lines */}
        {Array.from({ length: numStrings }).map((_, i) => (
          <line
            key={`string-${i}`}
            x1={padLeft + i * stringSpacing}
            y1={padTop}
            x2={padLeft + i * stringSpacing}
            y2={padTop + numFrets * fretSpacing}
            stroke="currentColor"
            strokeWidth={1}
            strokeOpacity={0.5}
          />
        ))}

        {/* Finger positions, muted/open indicators */}
        {frets.map((fret, stringIndex) => {
          const x = padLeft + stringIndex * stringSpacing;

          if (fret === -1) {
            // Muted string (X)
            return (
              <text
                key={`marker-${stringIndex}`}
                x={x}
                y={padTop - 8}
                fontSize="10"
                fill="currentColor"
                textAnchor="middle"
                opacity={0.6}
              >
                ×
              </text>
            );
          }

          if (fret === 0) {
            // Open string (O)
            return (
              <circle
                key={`marker-${stringIndex}`}
                cx={x}
                cy={padTop - 10}
                r={4}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                opacity={0.6}
              />
            );
          }

          // Fretted note
          const adjustedFret = fret - startFret + 1;
          const y = padTop + (adjustedFret - 0.5) * fretSpacing;

          return (
            <g key={`marker-${stringIndex}`}>
              <circle
                cx={x}
                cy={y}
                r={7}
                fill="hsl(var(--primary))"
              />
              {fingers && fingers[stringIndex] > 0 && (
                <text
                  x={x}
                  y={y + 3.5}
                  fontSize="8"
                  fill="white"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {fingers[stringIndex]}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
