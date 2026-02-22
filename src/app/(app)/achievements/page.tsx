import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { achievements, userAchievements } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

export default async function AchievementsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const allAchievements = await db.select().from(achievements);

  const userUnlocked = await db
    .select()
    .from(userAchievements)
    .where(eq(userAchievements.userId, session.user.id));

  const unlockedIds = new Set(userUnlocked.map((ua) => ua.achievementId));

  const categorize = (achievement: (typeof allAchievements)[0]) => {
    const cond = achievement.condition as { category?: string } | null;
    return cond?.category || "general";
  };

  const grouped = allAchievements.reduce(
    (acc, a) => {
      const cat = categorize(a);
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(a);
      return acc;
    },
    {} as Record<string, typeof allAchievements>
  );

  const categoryLabels: Record<string, string> = {
    first_steps: "First Steps",
    consistency: "Consistency",
    skill: "Skill Milestones",
    scores: "High Scores",
    theory: "Music Theory",
    general: "General",
  };

  const unlockedCount = userUnlocked.length;
  const totalCount = allAchievements.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Trophy className="h-8 w-8 text-primary" />
            Achievements
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your milestones and unlock rewards.
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {unlockedCount} / {totalCount}
        </Badge>
      </div>

      {Object.entries(grouped).map(([category, categoryAchievements]) => (
        <div key={category}>
          <h2 className="text-xl font-semibold mb-4">
            {categoryLabels[category] || category}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryAchievements.map((achievement) => {
              const unlocked = unlockedIds.has(achievement.id);
              const unlockedData = userUnlocked.find(
                (ua) => ua.achievementId === achievement.id
              );

              return (
                <Card
                  key={achievement.id}
                  className={unlocked ? "" : "opacity-50"}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">
                        {unlocked ? achievement.icon || "🏆" : "🔒"}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{achievement.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          {achievement.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge
                            variant={unlocked ? "default" : "outline"}
                            className="text-xs"
                          >
                            +{achievement.xpReward} XP
                          </Badge>
                          {unlocked && unlockedData && (
                            <span className="text-xs text-muted-foreground">
                              {new Date(
                                unlockedData.unlockedAt
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      {allAchievements.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              Achievements will be available once you start learning!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
