"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import { ChordDiagram } from "@/components/guitar/chord-diagram";
import { toast } from "sonner";

interface LessonViewerProps {
  lesson: {
    id: string;
    title: string;
    description: string | null;
    content: Record<string, unknown> | null;
    lessonType: string;
    difficulty: number;
    xpReward: number;
    tablature: Record<string, unknown> | null;
    chordDiagrams: Record<string, unknown>[] | null;
  };
  path: { id: string; title: string };
  progress: {
    status: string;
    bestScore: number;
    attempts: number;
  };
  userId: string;
}

export function LessonViewer({ lesson, path, progress, userId }: LessonViewerProps) {
  const [completing, setCompleting] = useState(false);
  const content = lesson.content as {
    sections?: { title: string; body: string; type?: string }[];
  } | null;

  async function markComplete() {
    setCompleting(true);
    try {
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          durationSeconds: 0,
          score: 100,
          markComplete: true,
        }),
      });
      if (res.ok) {
        toast.success(`Lesson completed! +${lesson.xpReward} XP`);
      }
    } catch {
      toast.error("Failed to save progress");
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/learn" className="hover:text-foreground transition-colors">
          Learn
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link
          href={`/learn/${path.id}`}
          className="hover:text-foreground transition-colors"
        >
          {path.title}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground">{lesson.title}</span>
      </div>

      {/* Lesson Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">{lesson.title}</h1>
          <Badge>{lesson.lessonType}</Badge>
        </div>
        {lesson.description && (
          <p className="text-muted-foreground">{lesson.description}</p>
        )}
        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
          <span>Difficulty: {lesson.difficulty}/100</span>
          <span>+{lesson.xpReward} XP</span>
          {progress.bestScore > 0 && <span>Best: {progress.bestScore}%</span>}
          <span>Attempts: {progress.attempts}</span>
        </div>
      </div>

      <Separator />

      {/* Lesson Content */}
      {content?.sections?.map((section, index) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              {section.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: section.body }}
            />
          </CardContent>
        </Card>
      ))}

      {/* Chord Diagrams */}
      {lesson.chordDiagrams && lesson.chordDiagrams.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Chord Diagrams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-8 justify-center">
              {lesson.chordDiagrams.map((chord, index) => (
                <ChordDiagram
                  key={index}
                  name={(chord as { name?: string }).name || ""}
                  frets={(chord as { frets?: number[] }).frets || []}
                  fingers={(chord as { fingers?: number[] }).fingers || []}
                  startFret={(chord as { startFret?: number }).startFret}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tablature */}
      {lesson.tablature && (
        <Card>
          <CardHeader>
            <CardTitle>Tablature</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="font-mono text-sm overflow-x-auto p-4 bg-muted rounded-lg">
              {(lesson.tablature as { tab?: string }).tab || "No tab available"}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* No content fallback */}
      {!content?.sections?.length && !lesson.chordDiagrams?.length && !lesson.tablature && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              Lesson content is being prepared. Check back soon!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4">
        <Link href={`/learn/${path.id}`}>
          <Button variant="ghost">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Path
          </Button>
        </Link>
        <div className="flex gap-3">
          {lesson.lessonType !== "theory" && (
            <Link href={`/practice/${lesson.id}`}>
              <Button variant="outline">
                <Mic className="mr-2 h-4 w-4" />
                Practice This
              </Button>
            </Link>
          )}
          <Button
            onClick={markComplete}
            disabled={completing || progress.status === "completed" || progress.status === "mastered"}
          >
            <CheckCircle2 className="mr-2 h-4 w-4" />
            {progress.status === "completed" || progress.status === "mastered"
              ? "Completed"
              : completing
              ? "Saving..."
              : "Mark Complete"}
          </Button>
        </div>
      </div>
    </div>
  );
}
