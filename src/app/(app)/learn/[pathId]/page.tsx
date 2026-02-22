import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { learningPaths, lessons, userProgress } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  CheckCircle2,
  Circle,
  Star,
  PlayCircle,
} from "lucide-react";

export default async function LearningPathPage({
  params,
}: {
  params: Promise<{ pathId: string }>;
}) {
  const { pathId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [path] = await db
    .select()
    .from(learningPaths)
    .where(eq(learningPaths.id, pathId))
    .limit(1);

  if (!path) notFound();

  const pathLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.learningPathId, pathId))
    .orderBy(lessons.orderIndex);

  // Get user progress for all lessons in this path
  const progressList = await db
    .select()
    .from(userProgress)
    .where(
      and(
        eq(userProgress.userId, session.user.id),
      )
    );

  const progressMap = new Map(
    progressList.map((p) => [p.lessonId, p])
  );

  const lessonTypeIcons: Record<string, string> = {
    theory: "📖",
    technique: "🎸",
    song: "🎵",
    exercise: "💪",
    ear_training: "👂",
  };

  const statusIcons: Record<string, React.ReactNode> = {
    locked: <Lock className="h-5 w-5 text-muted-foreground" />,
    available: <Circle className="h-5 w-5 text-primary" />,
    in_progress: <PlayCircle className="h-5 w-5 text-amber-400" />,
    completed: <CheckCircle2 className="h-5 w-5 text-emerald-400" />,
    mastered: <Star className="h-5 w-5 text-amber-400 fill-amber-400" />,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/learn" className="hover:text-foreground transition-colors">
          Learning Paths
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground">{path.title}</span>
      </div>

      <div>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{path.icon || "📚"}</span>
          <h1 className="text-3xl font-bold">{path.title}</h1>
        </div>
        <p className="text-muted-foreground">{path.description}</p>
        <Badge variant="outline" className="mt-2">
          {path.skillLevel?.replace("_", " ")}
        </Badge>
      </div>

      <div className="space-y-3">
        {pathLessons.map((lesson, index) => {
          const progress = progressMap.get(lesson.id);
          const status = progress?.status || (index === 0 ? "available" : "locked");
          const isLocked = status === "locked";

          return (
            <Card
              key={lesson.id}
              className={isLocked ? "opacity-60" : "hover:border-primary/50 transition-colors"}
            >
              <CardContent className="py-4">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-8 text-center">
                    {statusIcons[status] || statusIcons.locked}
                  </div>
                  <div className="flex-shrink-0 text-2xl">
                    {lessonTypeIcons[lesson.lessonType] || "📝"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium truncate">{lesson.title}</h3>
                      <Badge variant="outline" className="text-xs flex-shrink-0">
                        {lesson.lessonType}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {lesson.description}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>+{lesson.xpReward} XP</span>
                      {progress?.bestScore != null && progress.bestScore > 0 && (
                        <span>Best: {progress.bestScore}%</span>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    {!isLocked ? (
                      <Link href={`/learn/${pathId}/${lesson.id}`}>
                        <Button size="sm" variant={status === "completed" || status === "mastered" ? "outline" : "default"}>
                          {status === "completed" || status === "mastered" ? "Review" : status === "in_progress" ? "Continue" : "Start"}
                          <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                      </Link>
                    ) : (
                      <Button size="sm" variant="ghost" disabled>
                        <Lock className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {pathLessons.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No lessons in this path yet. Check back soon!
            </p>
          </CardContent>
        </Card>
      )}

      <Link href="/learn">
        <Button variant="ghost">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Learning Paths
        </Button>
      </Link>
    </div>
  );
}
