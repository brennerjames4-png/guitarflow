import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { learningPaths, lessons, userProgress } from "@/lib/db/schema";
import { eq, and, count, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ChevronRight } from "lucide-react";

export default async function LearnPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const paths = await db
    .select()
    .from(learningPaths)
    .orderBy(learningPaths.orderIndex);

  // Get lesson counts and completion for each path
  const pathStats = await Promise.all(
    paths.map(async (path) => {
      const [lessonCount] = await db
        .select({ count: count() })
        .from(lessons)
        .where(eq(lessons.learningPathId, path.id));

      const [completedCount] = await db
        .select({ count: count() })
        .from(userProgress)
        .innerJoin(lessons, eq(userProgress.lessonId, lessons.id))
        .where(
          and(
            eq(lessons.learningPathId, path.id),
            eq(userProgress.userId, userId),
            sql`${userProgress.status} IN ('completed', 'mastered')`
          )
        );

      return {
        ...path,
        totalLessons: lessonCount.count,
        completedLessons: completedCount.count,
      };
    })
  );

  const skillLevelOrder = [
    "absolute_beginner",
    "beginner",
    "intermediate",
    "advanced",
    "expert",
  ];

  const grouped = skillLevelOrder
    .map((level) => ({
      level,
      label: level.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()),
      paths: pathStats.filter((p) => p.skillLevel === level),
    }))
    .filter((g) => g.paths.length > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Learning Paths</h1>
        <p className="text-muted-foreground mt-1">
          Choose a path that matches your skill level and goals.
        </p>
      </div>

      {grouped.map((group) => (
        <div key={group.level}>
          <h2 className="text-xl font-semibold mb-4">{group.label}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.paths.map((path) => {
              const progressPercent =
                path.totalLessons > 0
                  ? (Number(path.completedLessons) / Number(path.totalLessons)) * 100
                  : 0;

              return (
                <Link key={path.id} href={`/learn/${path.id}`}>
                  <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="text-3xl">{path.icon || "📚"}</div>
                        <Badge variant="outline">
                          {Number(path.totalLessons)} lessons
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{path.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        {path.description}
                      </p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>
                            {Number(path.completedLessons)} / {Number(path.totalLessons)} complete
                          </span>
                          <span>{Math.round(progressPercent)}%</span>
                        </div>
                        <Progress value={progressPercent} className="h-2" />
                      </div>
                      <div className="flex items-center justify-end mt-4 text-sm text-primary">
                        Continue
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      {grouped.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No learning paths available yet. Check back soon!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
