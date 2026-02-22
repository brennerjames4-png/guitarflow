import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { practiceSessions, userProgress, users, lessons } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      lessonId,
      durationSeconds,
      score,
      audioAnalysis,
      aiFeedback,
      markComplete,
    } = await req.json();

    // Save practice session
    const [practiceSession] = await db
      .insert(practiceSessions)
      .values({
        userId: session.user.id,
        lessonId: lessonId || null,
        durationSeconds: durationSeconds || 0,
        score: score || null,
        audioAnalysis: audioAnalysis || null,
        aiFeedback: aiFeedback || null,
      })
      .returning();

    // If this is for a specific lesson, update progress
    if (lessonId) {
      const [existing] = await db
        .select()
        .from(userProgress)
        .where(
          and(
            eq(userProgress.userId, session.user.id),
            eq(userProgress.lessonId, lessonId)
          )
        )
        .limit(1);

      if (existing) {
        const updates: Record<string, unknown> = {
          attempts: sql`${userProgress.attempts} + 1`,
          lastAttemptAt: new Date(),
        };

        if (score && (!existing.bestScore || score > existing.bestScore)) {
          updates.bestScore = score;
        }

        if (markComplete && existing.status !== "mastered") {
          updates.status = "completed";
          updates.completedAt = new Date();
        }

        await db
          .update(userProgress)
          .set(updates)
          .where(eq(userProgress.id, existing.id));
      } else {
        await db.insert(userProgress).values({
          userId: session.user.id,
          lessonId,
          status: markComplete ? "completed" : "in_progress",
          bestScore: score || 0,
          attempts: 1,
          lastAttemptAt: new Date(),
          completedAt: markComplete ? new Date() : null,
        });
      }

      // Award XP if completing a lesson
      if (markComplete) {
        const [lesson] = await db
          .select()
          .from(lessons)
          .where(eq(lessons.id, lessonId))
          .limit(1);

        if (lesson) {
          await db
            .update(users)
            .set({
              totalXp: sql`${users.totalXp} + ${lesson.xpReward}`,
              updatedAt: new Date(),
            })
            .where(eq(users.id, session.user.id));
        }

        // Unlock next lesson in the path
        if (lesson) {
          const nextLessons = await db
            .select()
            .from(lessons)
            .where(eq(lessons.requiredLessonId, lessonId));

          for (const next of nextLessons) {
            const [existingProgress] = await db
              .select()
              .from(userProgress)
              .where(
                and(
                  eq(userProgress.userId, session.user.id),
                  eq(userProgress.lessonId, next.id)
                )
              )
              .limit(1);

            if (!existingProgress) {
              await db.insert(userProgress).values({
                userId: session.user.id,
                lessonId: next.id,
                status: "available",
              });
            } else if (existingProgress.status === "locked") {
              await db
                .update(userProgress)
                .set({ status: "available" })
                .where(eq(userProgress.id, existingProgress.id));
            }
          }
        }
      }
    }

    // Update streak
    const today = new Date().toISOString().split("T")[0];
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    if (user && user.lastPracticeDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      const newStreak =
        user.lastPracticeDate === yesterdayStr ? user.streakDays + 1 : 1;

      await db
        .update(users)
        .set({
          lastPracticeDate: today,
          streakDays: newStreak,
          totalXp: sql`${users.totalXp} + 20`, // Daily login XP
          updatedAt: new Date(),
        })
        .where(eq(users.id, session.user.id));
    }

    return NextResponse.json({ id: practiceSession.id });
  } catch (error) {
    console.error("Practice session error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
