import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function seed() {
  console.log("Seeding database...");

  // ============================================================
  // LEARNING PATHS
  // ============================================================
  const [absoluteBeginnerPath] = await db
    .insert(schema.learningPaths)
    .values({
      title: "First Steps",
      description:
        "Never touched a guitar? Start here. Learn everything from how to hold it to playing your first song.",
      skillLevel: "absolute_beginner",
      orderIndex: 1,
      icon: "🌱",
    })
    .returning();

  const [beginnerPath] = await db
    .insert(schema.learningPaths)
    .values({
      title: "Building Foundations",
      description:
        "Master open chords, strumming patterns, and play your first real songs.",
      skillLevel: "beginner",
      orderIndex: 2,
      icon: "🎸",
    })
    .returning();

  const [intermediatePath] = await db
    .insert(schema.learningPaths)
    .values({
      title: "Level Up",
      description:
        "Barre chords, fingerpicking, the CAGED system, and improvisation basics.",
      skillLevel: "intermediate",
      orderIndex: 3,
      icon: "🚀",
    })
    .returning();

  const [advancedPath] = await db
    .insert(schema.learningPaths)
    .values({
      title: "Advanced Mastery",
      description:
        "Modes, jazz chords, advanced techniques, composition, and complex solos.",
      skillLevel: "advanced",
      orderIndex: 4,
      icon: "⭐",
    })
    .returning();

  console.log("Learning paths created.");

  // ============================================================
  // ABSOLUTE BEGINNER LESSONS
  // ============================================================
  const abLessons = [
    {
      title: "Parts of the Guitar",
      description: "Learn the anatomy of your guitar — every part and what it does.",
      lessonType: "theory" as const,
      difficulty: 1,
      xpReward: 50,
      orderIndex: 1,
      content: {
        sections: [
          {
            title: "Welcome!",
            body: "<p>Before you play a single note, let's get to know your guitar. Understanding the parts of the guitar will help you follow along with every lesson from here on out.</p>",
          },
          {
            title: "The Headstock",
            body: "<p>The <strong>headstock</strong> is at the very top of the guitar. It holds the <strong>tuning pegs</strong> (also called tuning machines or tuners). You turn these to tune each string up or down.</p>",
          },
          {
            title: "The Nut",
            body: "<p>The <strong>nut</strong> is a small piece of bone, plastic, or metal at the top of the neck. It has grooves that hold each string in place and sets the spacing between strings.</p>",
          },
          {
            title: "The Neck & Fretboard",
            body: "<p>The long part you press strings against is the <strong>neck</strong>. The front of the neck is called the <strong>fretboard</strong> (or fingerboard). The metal strips across it are called <strong>frets</strong>. When you press a string down behind a fret, it shortens the string and changes the note.</p>",
          },
          {
            title: "The Body",
            body: "<p>The large part of the guitar is the <strong>body</strong>. On an acoustic guitar, it has a <strong>sound hole</strong> that amplifies the vibrations of the strings. On an electric guitar, <strong>pickups</strong> capture the string vibrations and convert them to an electrical signal.</p>",
          },
          {
            title: "The Bridge",
            body: "<p>The <strong>bridge</strong> is on the body where the strings are anchored. It transfers string vibrations to the body (acoustic) or holds the strings in place (electric). The <strong>saddle</strong> sits on the bridge and is the point where strings make contact.</p>",
          },
          {
            title: "The Strings",
            body: "<p>A standard guitar has <strong>6 strings</strong>. From thickest to thinnest, they are tuned to: <strong>E A D G B E</strong>. The thickest string (low E) is string 6, and the thinnest (high E) is string 1. A common mnemonic: <strong>E</strong>very <strong>A</strong>mateur <strong>D</strong>oes <strong>G</strong>et <strong>B</strong>etter <strong>E</strong>ventually!</p>",
          },
        ],
      },
    },
    {
      title: "How to Hold the Guitar",
      description: "Proper posture and hand position for comfortable playing.",
      lessonType: "technique" as const,
      difficulty: 2,
      xpReward: 50,
      orderIndex: 2,
      content: {
        sections: [
          {
            title: "Sitting Position",
            body: "<p>Sit in a chair without arms. Rest the guitar body on your right thigh (if you're right-handed). The neck should angle slightly upward. Keep your back straight — good posture prevents fatigue and pain.</p>",
          },
          {
            title: "Your Fretting Hand (Left Hand)",
            body: "<p>Your thumb rests on the back of the neck, roughly behind the frets you're playing. Your fingers curve over the fretboard. Press strings with your <strong>fingertips</strong>, not the flat pads. Keep your fingers as close to the frets as possible for clean sound.</p>",
          },
          {
            title: "Your Strumming Hand (Right Hand)",
            body: "<p>Your right arm rests on the upper edge of the guitar body. Your hand hangs naturally over the sound hole (acoustic) or pickups (electric). Strum with a relaxed wrist motion — the movement comes from the wrist, not the whole arm.</p>",
          },
          {
            title: "Tips for Comfort",
            body: "<ul><li>Don't grip the neck too tightly — light pressure is enough</li><li>Keep your shoulders relaxed</li><li>Take breaks if your fingers hurt — calluses will develop over time!</li><li>If anything hurts (especially wrists or back), adjust your position</li></ul>",
          },
        ],
      },
    },
    {
      title: "String Names & Tuning",
      description: "Learn the names of each string and how to tune your guitar.",
      lessonType: "theory" as const,
      difficulty: 5,
      xpReward: 75,
      orderIndex: 3,
      content: {
        sections: [
          {
            title: "The 6 Strings",
            body: "<p>From thickest (closest to you) to thinnest:</p><ul><li><strong>String 6</strong>: E (Low E)</li><li><strong>String 5</strong>: A</li><li><strong>String 4</strong>: D</li><li><strong>String 3</strong>: G</li><li><strong>String 2</strong>: B</li><li><strong>String 1</strong>: E (High E)</li></ul><p>Memorize this: <strong>E-A-D-G-B-E</strong></p>",
          },
          {
            title: "Why Tuning Matters",
            body: "<p>If your guitar is out of tune, even perfectly played notes will sound wrong. Tune your guitar <strong>every time</strong> you pick it up.</p>",
          },
          {
            title: "Use the GuitarFlow Tuner",
            body: "<p>Head to the <strong>Tuner</strong> page in the sidebar! Play each string and the tuner will tell you whether you need to tune up (tighten) or down (loosen). Green means you're in tune!</p>",
          },
        ],
      },
    },
    {
      title: "Your First Strum",
      description: "Play your first sounds — strumming open strings!",
      lessonType: "exercise" as const,
      difficulty: 5,
      xpReward: 75,
      orderIndex: 4,
      content: {
        sections: [
          {
            title: "Open Strings",
            body: "<p>An <strong>open string</strong> is one you play without pressing any frets. Let's start by simply strumming all 6 open strings with a <strong>downstroke</strong> — brush your thumb or a pick across all strings from the thickest to thinnest.</p>",
          },
          {
            title: "The Downstroke",
            body: "<p>Hold your pick (or use your thumb) and brush <strong>down</strong> across all six strings in one smooth motion. Keep your wrist loose. Don't dig into the strings — let the pick glide across them.</p>",
          },
          {
            title: "Try It!",
            body: "<p>Strum down slowly, listening to each string ring out. Then try strumming at a steady pace: <strong>down, down, down, down</strong>. Try to keep an even rhythm.</p><p>Go to the <strong>Practice</strong> page and let the microphone listen to your strumming!</p>",
          },
        ],
      },
    },
    {
      title: "Reading Guitar Tabs",
      description: "Understand tablature — the guitarist's shortcut to reading music.",
      lessonType: "theory" as const,
      difficulty: 8,
      xpReward: 100,
      orderIndex: 5,
      content: {
        sections: [
          {
            title: "What is Tablature?",
            body: "<p>Guitar tablature (or 'tabs') is a simple way to write down guitar music. Unlike standard notation, tabs tell you <strong>exactly</strong> where to put your fingers.</p>",
          },
          {
            title: "How to Read Tabs",
            body: "<p>Tabs have <strong>6 horizontal lines</strong>, each representing a string:</p><pre>e|---(thinnest, string 1)---\nB|---\nG|---\nD|---\nA|---\nE|---(thickest, string 6)---</pre><p>Numbers on the lines tell you which <strong>fret</strong> to press. A <strong>0</strong> means play the open string.</p>",
          },
          {
            title: "Example",
            body: "<pre>e|---0---1---3---|\nB|---0---0---0---|\nG|---0---0---0---|\nD|---2---2---0---|\nA|---2---3---2---|\nE|---0---x---3---|</pre><p>Read left to right. Numbers stacked vertically are played at the same time (a chord). An <strong>x</strong> means don't play that string.</p>",
          },
        ],
      },
      tablature: {
        tab: "e|---0---1---3---|\nB|---0---0---0---|\nG|---0---0---0---|\nD|---2---2---0---|\nA|---2---3---2---|\nE|---0---x---3---|",
      },
    },
    {
      title: "Your First Chord: Em",
      description: "Learn the Em (E minor) chord — one of the easiest chords on guitar.",
      lessonType: "technique" as const,
      difficulty: 10,
      xpReward: 100,
      orderIndex: 6,
      content: {
        sections: [
          {
            title: "Why Em First?",
            body: "<p>E minor only requires <strong>two fingers</strong>, making it the perfect first chord. It sounds great and is used in thousands of songs.</p>",
          },
          {
            title: "Finger Placement",
            body: "<p>Place your <strong>middle finger</strong> (finger 2) on the <strong>2nd fret of the A string</strong> (string 5). Place your <strong>ring finger</strong> (finger 3) on the <strong>2nd fret of the D string</strong> (string 4). All other strings are played <strong>open</strong>.</p>",
          },
          {
            title: "Strum & Listen",
            body: "<p>Strum all 6 strings. Every string should ring clearly. If any sound muted or buzzy, check that your fingers are pressing firmly and close to the fret wire (but not on top of it).</p>",
          },
        ],
      },
      chordDiagrams: [
        { name: "Em", frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
      ],
    },
    {
      title: "Your Second Chord: Am",
      description: "Learn Am (A minor) and practice switching between Em and Am.",
      lessonType: "technique" as const,
      difficulty: 15,
      xpReward: 100,
      orderIndex: 7,
      content: {
        sections: [
          {
            title: "A Minor (Am)",
            body: "<p>Am uses <strong>three fingers</strong> and is one of the most common chords in music.</p>",
          },
          {
            title: "Finger Placement",
            body: "<p><strong>Index finger</strong> (1): 1st fret, B string (string 2)<br/><strong>Middle finger</strong> (2): 2nd fret, D string (string 4)<br/><strong>Ring finger</strong> (3): 2nd fret, G string (string 3)</p><p>Strum from the A string (string 5) — don't hit the low E (string 6).</p>",
          },
          {
            title: "Switching Exercise: Em ↔ Am",
            body: "<p>Practice switching between Em and Am. Strum Em four times, then switch to Am and strum four times. Repeat! Start slow and gradually speed up as the transition becomes smoother.</p>",
          },
        ],
      },
      chordDiagrams: [
        { name: "Em", frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
        { name: "Am", frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
      ],
    },
    {
      title: "The C Major Chord",
      description: "Learn one of the most important chords in music.",
      lessonType: "technique" as const,
      difficulty: 18,
      xpReward: 100,
      orderIndex: 8,
      content: {
        sections: [
          {
            title: "C Major",
            body: "<p>C major is a foundational chord that appears in countless songs across all genres.</p>",
          },
          {
            title: "Finger Placement",
            body: "<p><strong>Index finger</strong> (1): 1st fret, B string (string 2)<br/><strong>Middle finger</strong> (2): 2nd fret, D string (string 4)<br/><strong>Ring finger</strong> (3): 3rd fret, A string (string 5)</p><p>Strum from the A string (5) down. Don't hit the low E (6).</p>",
          },
          {
            title: "Common Issue",
            body: "<p>Make sure your ring finger on the 3rd fret isn't accidentally muting the open G string. Curl your fingers so only the tips press the strings.</p>",
          },
        ],
      },
      chordDiagrams: [
        { name: "C", frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
      ],
    },
    {
      title: "The G Major Chord",
      description: "Learn G major — a staple chord for every guitarist.",
      lessonType: "technique" as const,
      difficulty: 20,
      xpReward: 100,
      orderIndex: 9,
      content: {
        sections: [
          {
            title: "G Major",
            body: "<p>G major is one of the 'big five' open chords every guitarist must know.</p>",
          },
          {
            title: "Finger Placement",
            body: "<p><strong>Middle finger</strong> (2): 3rd fret, low E string (string 6)<br/><strong>Index finger</strong> (1): 2nd fret, A string (string 5)<br/><strong>Ring finger</strong> (3): 3rd fret, high E string (string 1)</p><p>Strum all 6 strings!</p>",
          },
        ],
      },
      chordDiagrams: [
        { name: "G", frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
      ],
    },
    {
      title: "The D Major Chord",
      description: "Complete your first set of essential open chords.",
      lessonType: "technique" as const,
      difficulty: 20,
      xpReward: 100,
      orderIndex: 10,
      content: {
        sections: [
          {
            title: "D Major",
            body: "<p>D major has a bright, happy sound and is used in almost every genre.</p>",
          },
          {
            title: "Finger Placement",
            body: "<p><strong>Index finger</strong> (1): 2nd fret, G string (string 3)<br/><strong>Ring finger</strong> (3): 3rd fret, B string (string 2)<br/><strong>Middle finger</strong> (2): 2nd fret, high E string (string 1)</p><p>Only strum the top 4 strings (D, G, B, E). Don't hit the A or low E strings.</p>",
          },
        ],
      },
      chordDiagrams: [
        { name: "D", frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
      ],
    },
    {
      title: "Basic Strumming Patterns",
      description: "Learn your first real strumming pattern: down-down-up-up-down-up.",
      lessonType: "exercise" as const,
      difficulty: 22,
      xpReward: 125,
      orderIndex: 11,
      content: {
        sections: [
          {
            title: "The Universal Pattern",
            body: "<p>This pattern works over hundreds of songs:</p><p><strong>D D U U D U</strong></p><p>(D = Down stroke, U = Up stroke)</p><p>Count it as: <strong>1 2 &amp; &amp; 3 &amp;</strong></p>",
          },
          {
            title: "How to Practice",
            body: "<ol><li>Start with just downstrokes on a single chord (like Em)</li><li>Add upstrokes: Down-Up, Down-Up (even rhythm)</li><li>Try the full pattern: D D U U D U</li><li>Start <strong>very slowly</strong>. Speed is not the goal — consistency is!</li></ol>",
          },
          {
            title: "Practice Tip",
            body: "<p>Use a metronome (or the practice mode) and start at 60 BPM. Only increase speed when the pattern feels natural.</p>",
          },
        ],
      },
    },
    {
      title: "Your First Song: Two-Chord Song",
      description: "Put it all together! Play a song using Em and Am.",
      lessonType: "song" as const,
      difficulty: 25,
      xpReward: 200,
      orderIndex: 12,
      content: {
        sections: [
          {
            title: "Putting It Together",
            body: "<p>Now let's play a simple two-chord song pattern! This progression (Em → Am) is used in many popular songs.</p>",
          },
          {
            title: "The Pattern",
            body: "<p>Play 4 strums of <strong>Em</strong>, then 4 strums of <strong>Am</strong>. Repeat!</p><p><code>| Em Em Em Em | Am Am Am Am |</code></p><p>Use the D D U U D U strumming pattern on each chord. Start slowly!</p>",
          },
          {
            title: "Level Up Challenge",
            body: "<p>Once comfortable, try: <strong>Em (4 beats) → Am (4 beats) → C (4 beats) → D (4 beats)</strong>. This is one of the most common progressions in music!</p>",
          },
        ],
      },
      chordDiagrams: [
        { name: "Em", frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
        { name: "Am", frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
      ],
    },
  ];

  // Insert absolute beginner lessons with prerequisites
  let prevLessonId: string | null = null;
  for (const lesson of abLessons) {
    const result = await db
      .insert(schema.lessons)
      .values({
        learningPathId: absoluteBeginnerPath.id,
        title: lesson.title,
        description: lesson.description,
        lessonType: lesson.lessonType,
        difficulty: lesson.difficulty,
        xpReward: lesson.xpReward,
        orderIndex: lesson.orderIndex,
        requiredLessonId: prevLessonId,
        content: lesson.content as unknown as Record<string, unknown>,
        tablature: ("tablature" in lesson ? lesson.tablature : null) as Record<string, unknown> | null,
        chordDiagrams: ("chordDiagrams" in lesson ? lesson.chordDiagrams : null) as Record<string, unknown>[] | null,
      })
      .returning();
    prevLessonId = result[0].id;
  }
  console.log(`Absolute beginner lessons created: ${abLessons.length}`);

  // ============================================================
  // BEGINNER LESSONS (abbreviated)
  // ============================================================
  const beginnerLessons = [
    { title: "Open Chords Review: E, A, D", description: "Solidify your open chord knowledge.", lessonType: "technique" as const, difficulty: 25, xpReward: 75, orderIndex: 1 },
    { title: "The E Major Chord", description: "Learn E major — a powerful, full-sounding chord.", lessonType: "technique" as const, difficulty: 25, xpReward: 100, orderIndex: 2 },
    { title: "The A Major Chord", description: "Master A major with proper finger placement.", lessonType: "technique" as const, difficulty: 28, xpReward: 100, orderIndex: 3 },
    { title: "Chord Transitions: G-C-D", description: "Smooth out the most common chord changes.", lessonType: "exercise" as const, difficulty: 30, xpReward: 125, orderIndex: 4 },
    { title: "The Dm Chord", description: "Add D minor to your chord vocabulary.", lessonType: "technique" as const, difficulty: 30, xpReward: 100, orderIndex: 5 },
    { title: "Rhythm Basics: 4/4 Time", description: "Understand the most common time signature.", lessonType: "theory" as const, difficulty: 25, xpReward: 75, orderIndex: 6 },
    { title: "3/4 Time (Waltz)", description: "Learn to play in waltz time.", lessonType: "theory" as const, difficulty: 28, xpReward: 75, orderIndex: 7 },
    { title: "Introduction to the Pentatonic Scale", description: "Learn the most versatile scale in guitar.", lessonType: "technique" as const, difficulty: 35, xpReward: 150, orderIndex: 8 },
    { title: "Easy Song: 4-Chord Song", description: "Play a classic G-C-Em-D progression.", lessonType: "song" as const, difficulty: 35, xpReward: 200, orderIndex: 9 },
    { title: "Power Chords Introduction", description: "Your first power chords — the backbone of rock.", lessonType: "technique" as const, difficulty: 38, xpReward: 150, orderIndex: 10 },
  ];

  prevLessonId = null;
  for (const lesson of beginnerLessons) {
    const result = await db
      .insert(schema.lessons)
      .values({
        learningPathId: beginnerPath.id,
        title: lesson.title,
        description: lesson.description,
        lessonType: lesson.lessonType,
        difficulty: lesson.difficulty,
        xpReward: lesson.xpReward,
        orderIndex: lesson.orderIndex,
        requiredLessonId: prevLessonId,
        content: { sections: [{ title: lesson.title, body: `<p>${lesson.description} Full content coming soon.</p>` }] },
      })
      .returning();
    prevLessonId = result[0].id;
  }
  console.log(`Beginner lessons created: ${beginnerLessons.length}`);

  // ============================================================
  // INTERMEDIATE LESSONS (abbreviated)
  // ============================================================
  const intermediateLessons = [
    { title: "Barre Chords: F Major", description: "The dreaded F chord — conquer it!", lessonType: "technique" as const, difficulty: 50, xpReward: 200, orderIndex: 1 },
    { title: "Barre Chords: Bm", description: "Another essential barre chord.", lessonType: "technique" as const, difficulty: 50, xpReward: 200, orderIndex: 2 },
    { title: "Moveable Chord Shapes", description: "Use barre chords to play any chord anywhere.", lessonType: "theory" as const, difficulty: 55, xpReward: 150, orderIndex: 3 },
    { title: "Fingerpicking Basics", description: "Introduction to fingerpicking patterns.", lessonType: "technique" as const, difficulty: 55, xpReward: 200, orderIndex: 4 },
    { title: "Travis Picking", description: "The alternating bass fingerpicking pattern.", lessonType: "technique" as const, difficulty: 60, xpReward: 200, orderIndex: 5 },
    { title: "The CAGED System", description: "Unlock the entire fretboard.", lessonType: "theory" as const, difficulty: 60, xpReward: 200, orderIndex: 6 },
    { title: "Major Scale Patterns", description: "Learn the major scale across the fretboard.", lessonType: "technique" as const, difficulty: 60, xpReward: 175, orderIndex: 7 },
    { title: "Minor Scale Patterns", description: "Navigate minor scales in all positions.", lessonType: "technique" as const, difficulty: 62, xpReward: 175, orderIndex: 8 },
    { title: "Common Progressions: I-IV-V-I", description: "The foundation of Western music.", lessonType: "theory" as const, difficulty: 55, xpReward: 150, orderIndex: 9 },
    { title: "Introduction to Improvisation", description: "Start creating your own melodies.", lessonType: "technique" as const, difficulty: 65, xpReward: 200, orderIndex: 10 },
  ];

  prevLessonId = null;
  for (const lesson of intermediateLessons) {
    const result = await db
      .insert(schema.lessons)
      .values({
        learningPathId: intermediatePath.id,
        title: lesson.title,
        description: lesson.description,
        lessonType: lesson.lessonType,
        difficulty: lesson.difficulty,
        xpReward: lesson.xpReward,
        orderIndex: lesson.orderIndex,
        requiredLessonId: prevLessonId,
        content: { sections: [{ title: lesson.title, body: `<p>${lesson.description} Full content coming soon.</p>` }] },
      })
      .returning();
    prevLessonId = result[0].id;
  }
  console.log(`Intermediate lessons created: ${intermediateLessons.length}`);

  // ============================================================
  // ADVANCED LESSONS (abbreviated)
  // ============================================================
  const advancedLessons = [
    { title: "Dorian Mode", description: "The 'jazz minor' sound.", lessonType: "theory" as const, difficulty: 70, xpReward: 200, orderIndex: 1 },
    { title: "Mixolydian Mode", description: "The 'blues dominant' sound.", lessonType: "theory" as const, difficulty: 70, xpReward: 200, orderIndex: 2 },
    { title: "Jazz Chords: 7ths", description: "Dominant 7th, Major 7th, Minor 7th.", lessonType: "technique" as const, difficulty: 72, xpReward: 200, orderIndex: 3 },
    { title: "Jazz Chords: Extended", description: "9ths, 11ths, 13ths.", lessonType: "technique" as const, difficulty: 78, xpReward: 250, orderIndex: 4 },
    { title: "Sweep Picking", description: "Economy of motion for arpeggios.", lessonType: "technique" as const, difficulty: 85, xpReward: 300, orderIndex: 5 },
    { title: "Tapping Technique", description: "Two-hand tapping fundamentals.", lessonType: "technique" as const, difficulty: 82, xpReward: 250, orderIndex: 6 },
    { title: "Legato Playing", description: "Smooth hammer-ons and pull-offs.", lessonType: "technique" as const, difficulty: 75, xpReward: 200, orderIndex: 7 },
    { title: "Advanced Theory: Secondary Dominants", description: "Add color to your progressions.", lessonType: "theory" as const, difficulty: 80, xpReward: 250, orderIndex: 8 },
    { title: "Composition Basics", description: "Start writing your own music.", lessonType: "theory" as const, difficulty: 70, xpReward: 200, orderIndex: 9 },
    { title: "Transcription by Ear", description: "Develop your ear by figuring out songs.", lessonType: "ear_training" as const, difficulty: 75, xpReward: 250, orderIndex: 10 },
  ];

  prevLessonId = null;
  for (const lesson of advancedLessons) {
    const result = await db
      .insert(schema.lessons)
      .values({
        learningPathId: advancedPath.id,
        title: lesson.title,
        description: lesson.description,
        lessonType: lesson.lessonType,
        difficulty: lesson.difficulty,
        xpReward: lesson.xpReward,
        orderIndex: lesson.orderIndex,
        requiredLessonId: prevLessonId,
        content: { sections: [{ title: lesson.title, body: `<p>${lesson.description} Full content coming soon.</p>` }] },
      })
      .returning();
    prevLessonId = result[0].id;
  }
  console.log(`Advanced lessons created: ${advancedLessons.length}`);

  // ============================================================
  // ACHIEVEMENTS
  // ============================================================
  const achievementData = [
    // First Steps
    { title: "First Strum", description: "Complete your first practice session.", icon: "🎸", xpReward: 50, condition: { category: "first_steps", type: "first_practice" } },
    { title: "Chord Crafter", description: "Learn your first chord.", icon: "✋", xpReward: 50, condition: { category: "first_steps", type: "first_chord" } },
    { title: "In Tune", description: "Use the tuner successfully.", icon: "🎯", xpReward: 50, condition: { category: "first_steps", type: "first_tune" } },
    { title: "First Song", description: "Complete your first song lesson.", icon: "🎵", xpReward: 100, condition: { category: "first_steps", type: "first_song" } },
    // Consistency
    { title: "3-Day Streak", description: "Practice 3 days in a row.", icon: "🔥", xpReward: 75, condition: { category: "consistency", type: "streak", days: 3 } },
    { title: "7-Day Streak", description: "Practice 7 days in a row.", icon: "🔥", xpReward: 150, condition: { category: "consistency", type: "streak", days: 7 } },
    { title: "30-Day Streak", description: "Practice 30 days in a row!", icon: "🔥", xpReward: 500, condition: { category: "consistency", type: "streak", days: 30 } },
    { title: "365-Day Streak", description: "A full year of daily practice!", icon: "👑", xpReward: 2000, condition: { category: "consistency", type: "streak", days: 365 } },
    // Skill
    { title: "Barre None", description: "Complete your first barre chord lesson.", icon: "💪", xpReward: 150, condition: { category: "skill", type: "barre_chord" } },
    { title: "Scale Runner", description: "Complete a scale exercise.", icon: "🏃", xpReward: 100, condition: { category: "skill", type: "scale_complete" } },
    { title: "Shredder", description: "Complete an advanced technique lesson.", icon: "⚡", xpReward: 300, condition: { category: "skill", type: "advanced_technique" } },
    // Scores
    { title: "Perfectionist", description: "Get 100% on any lesson.", icon: "💯", xpReward: 200, condition: { category: "scores", type: "perfect_score" } },
    { title: "Hat Trick", description: "Get 3 perfect scores in a row.", icon: "🎩", xpReward: 300, condition: { category: "scores", type: "consecutive_perfect", count: 3 } },
    { title: "Flawless 10", description: "Get 10 perfect scores.", icon: "🌟", xpReward: 500, condition: { category: "scores", type: "total_perfect", count: 10 } },
    // Theory
    { title: "Theory Buff", description: "Complete all beginner theory topics.", icon: "📚", xpReward: 250, condition: { category: "theory", type: "theory_beginner_complete" } },
    { title: "Modal Master", description: "Learn all 7 modes.", icon: "🎭", xpReward: 500, condition: { category: "theory", type: "all_modes" } },
  ];

  await db.insert(schema.achievements).values(achievementData);
  console.log(`Achievements created: ${achievementData.length}`);

  // ============================================================
  // THEORY TOPICS
  // ============================================================
  const theoryData = [
    { title: "The Musical Alphabet", category: "notes" as const, skillLevel: "absolute_beginner" as const, orderIndex: 1, content: { body: "Music uses 7 natural notes: A B C D E F G, plus sharps/flats." } },
    { title: "Sharps and Flats", category: "notes" as const, skillLevel: "beginner" as const, orderIndex: 2, content: { body: "Sharps raise a note by a half step, flats lower by a half step." } },
    { title: "Half Steps and Whole Steps", category: "intervals" as const, skillLevel: "beginner" as const, orderIndex: 3, content: { body: "The smallest distance between notes is a half step (one fret)." } },
    { title: "Common Intervals", category: "intervals" as const, skillLevel: "beginner" as const, orderIndex: 4, content: { body: "Minor 3rd, Major 3rd, Perfect 5th, Octave." } },
    { title: "The Major Scale", category: "scales" as const, skillLevel: "beginner" as const, orderIndex: 5, content: { body: "W-W-H-W-W-W-H — the foundation of Western music." } },
    { title: "The Minor Scale", category: "scales" as const, skillLevel: "beginner" as const, orderIndex: 6, content: { body: "W-H-W-W-H-W-W — the darker counterpart to major." } },
    { title: "Pentatonic Scales", category: "scales" as const, skillLevel: "beginner" as const, orderIndex: 7, content: { body: "5-note scales that are the backbone of guitar soloing." } },
    { title: "How Chords Are Built", category: "chords" as const, skillLevel: "beginner" as const, orderIndex: 8, content: { body: "Stack every other note from a scale to build chords." } },
    { title: "Major and Minor Triads", category: "chords" as const, skillLevel: "beginner" as const, orderIndex: 9, content: { body: "Root + 3rd + 5th = a triad. Major vs minor depends on the 3rd." } },
    { title: "7th Chords", category: "chords" as const, skillLevel: "intermediate" as const, orderIndex: 10, content: { body: "Add a 7th to any triad for a richer sound." } },
    { title: "Understanding Keys", category: "keys" as const, skillLevel: "beginner" as const, orderIndex: 11, content: { body: "A key tells you which notes and chords 'belong' together." } },
    { title: "The Circle of Fifths", category: "keys" as const, skillLevel: "intermediate" as const, orderIndex: 12, content: { body: "A visual tool showing relationships between all 12 keys." } },
    { title: "Common Chord Progressions", category: "progressions" as const, skillLevel: "beginner" as const, orderIndex: 13, content: { body: "I-IV-V, I-V-vi-IV, ii-V-I and more." } },
    { title: "Nashville Number System", category: "progressions" as const, skillLevel: "intermediate" as const, orderIndex: 14, content: { body: "Use numbers instead of chord names to describe progressions." } },
    { title: "Note Values and Rests", category: "rhythm" as const, skillLevel: "beginner" as const, orderIndex: 15, content: { body: "Whole, half, quarter, eighth, sixteenth notes and their rests." } },
    { title: "Time Signatures", category: "rhythm" as const, skillLevel: "beginner" as const, orderIndex: 16, content: { body: "4/4, 3/4, 6/8 — how beats are grouped in measures." } },
    { title: "Introduction to Modes", category: "modes" as const, skillLevel: "intermediate" as const, orderIndex: 17, content: { body: "7 modes of the major scale, each with a unique sound." } },
    { title: "Interval Ear Training", category: "ear_training" as const, skillLevel: "beginner" as const, orderIndex: 18, content: { body: "Train your ear to recognize intervals by sound." } },
  ];

  await db.insert(schema.theoryTopics).values(theoryData);
  console.log(`Theory topics created: ${theoryData.length}`);

  console.log("Seed complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
