import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, userProgress, practiceSessions, lessons, learningPaths } from "@/lib/db/schema";
import { eq, desc, and, count } from "drizzle-orm";
import { redirect } from "next/navigation";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user) redirect("/login");
  if (!user.onboardingCompleted) redirect("/onboarding");

  // Fetch recent practice sessions
  const recentSessions = await db
    .select({
      id: practiceSessions.id,
      score: practiceSessions.score,
      durationSeconds: practiceSessions.durationSeconds,
      recordedAt: practiceSessions.recordedAt,
      lessonTitle: lessons.title,
    })
    .from(practiceSessions)
    .leftJoin(lessons, eq(practiceSessions.lessonId, lessons.id))
    .where(eq(practiceSessions.userId, session.user.id))
    .orderBy(desc(practiceSessions.recordedAt))
    .limit(5);

  // Fetch current progress
  const progressData = await db
    .select({
      status: userProgress.status,
      cnt: count(),
    })
    .from(userProgress)
    .where(eq(userProgress.userId, session.user.id))
    .groupBy(userProgress.status);

  // Fetch learning paths available for user
  const paths = await db
    .select()
    .from(learningPaths)
    .orderBy(learningPaths.orderIndex);

  // Find the next lesson to continue
  const inProgressLessons = await db
    .select({
      lessonId: userProgress.lessonId,
      lessonTitle: lessons.title,
      pathTitle: learningPaths.title,
      pathId: learningPaths.id,
    })
    .from(userProgress)
    .innerJoin(lessons, eq(userProgress.lessonId, lessons.id))
    .innerJoin(learningPaths, eq(lessons.learningPathId, learningPaths.id))
    .where(
      and(
        eq(userProgress.userId, session.user.id),
        eq(userProgress.status, "in_progress")
      )
    )
    .limit(1);

  const completedCount = progressData.find((p) => p.status === "completed")?.cnt ?? 0;
  const totalLessons = progressData.reduce((sum, p) => sum + Number(p.cnt), 0);

  return (
    <DashboardClient
      user={{
        displayName: user.displayName || "Guitarist",
        skillLevel: user.skillLevel || "absolute_beginner",
        totalXp: user.totalXp,
        currentLevel: user.currentLevel,
        streakDays: user.streakDays,
        lastPracticeDate: user.lastPracticeDate,
      }}
      recentSessions={recentSessions.map((s) => ({
        id: s.id,
        score: s.score,
        durationSeconds: s.durationSeconds,
        recordedAt: s.recordedAt.toISOString(),
        lessonTitle: s.lessonTitle || "Free Practice",
      }))}
      continueLesson={
        inProgressLessons[0]
          ? {
              lessonId: inProgressLessons[0].lessonId,
              lessonTitle: inProgressLessons[0].lessonTitle,
              pathTitle: inProgressLessons[0].pathTitle,
              pathId: inProgressLessons[0].pathId,
            }
          : null
      }
      completedLessons={Number(completedCount)}
      totalLessons={totalLessons}
      paths={paths}
    />
  );
}
