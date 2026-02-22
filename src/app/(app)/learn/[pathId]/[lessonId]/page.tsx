import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { lessons, learningPaths, userProgress } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect, notFound } from "next/navigation";
import { LessonViewer } from "./lesson-viewer";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ pathId: string; lessonId: string }>;
}) {
  const { pathId, lessonId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lesson) notFound();

  const [path] = await db
    .select()
    .from(learningPaths)
    .where(eq(learningPaths.id, pathId))
    .limit(1);

  if (!path) notFound();

  // Get or create user progress for this lesson
  let [progress] = await db
    .select()
    .from(userProgress)
    .where(
      and(
        eq(userProgress.userId, session.user.id),
        eq(userProgress.lessonId, lessonId)
      )
    )
    .limit(1);

  if (!progress) {
    [progress] = await db
      .insert(userProgress)
      .values({
        userId: session.user.id,
        lessonId: lessonId,
        status: "in_progress",
      })
      .returning();
  } else if (progress.status === "available") {
    await db
      .update(userProgress)
      .set({ status: "in_progress" })
      .where(eq(userProgress.id, progress.id));
    progress.status = "in_progress";
  }

  return (
    <LessonViewer
      lesson={{
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        content: lesson.content as Record<string, unknown>,
        lessonType: lesson.lessonType,
        difficulty: lesson.difficulty,
        xpReward: lesson.xpReward,
        tablature: lesson.tablature as Record<string, unknown> | null,
        chordDiagrams: lesson.chordDiagrams as Record<string, unknown>[] | null,
      }}
      path={{ id: path.id, title: path.title }}
      progress={{
        status: progress.status,
        bestScore: progress.bestScore || 0,
        attempts: progress.attempts,
      }}
      userId={session.user.id}
    />
  );
}
