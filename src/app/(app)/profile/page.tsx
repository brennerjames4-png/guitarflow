import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  users,
  practiceSessions,
  userProgress,
  userAchievements,
} from "@/lib/db/schema";
import { eq, desc, count, sql, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Flame, Star, Trophy, Clock, Zap } from "lucide-react";
import { getLevelTitle, getXpForLevel } from "@/stores/user-store";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user) redirect("/login");

  // Stats
  const [sessionStats] = await db
    .select({
      total: count(),
      totalDuration: sql<number>`COALESCE(SUM(${practiceSessions.durationSeconds}), 0)`,
    })
    .from(practiceSessions)
    .where(eq(practiceSessions.userId, session.user.id));

  const [completedLessons] = await db
    .select({ count: count() })
    .from(userProgress)
    .where(
      and(
        eq(userProgress.userId, session.user.id),
        sql`${userProgress.status} IN ('completed', 'mastered')`
      )
    );

  const [achievementCount] = await db
    .select({ count: count() })
    .from(userAchievements)
    .where(eq(userAchievements.userId, session.user.id));

  // Recent sessions for streak calendar
  const recentSessions = await db
    .select({
      date: sql<string>`DATE(${practiceSessions.recordedAt})`,
      count: count(),
    })
    .from(practiceSessions)
    .where(eq(practiceSessions.userId, session.user.id))
    .groupBy(sql`DATE(${practiceSessions.recordedAt})`)
    .orderBy(desc(sql`DATE(${practiceSessions.recordedAt})`))
    .limit(90);

  const currentLevelXp = getXpForLevel(user.currentLevel);
  const nextLevelXp = getXpForLevel(user.currentLevel + 1);
  const xpProgress =
    nextLevelXp > currentLevelXp
      ? ((user.totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100
      : 100;
  const levelTitle = getLevelTitle(user.currentLevel);

  const totalMinutes = Math.round((sessionStats?.totalDuration || 0) / 60);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                {(user.displayName || user.email)[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl font-bold">
                {user.displayName || "Guitarist"}
              </h1>
              <p className="text-muted-foreground">{user.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2 justify-center sm:justify-start">
                <Badge>{levelTitle}</Badge>
                <Badge variant="outline">
                  Level {user.currentLevel}
                </Badge>
                <Badge variant="secondary">
                  {user.skillLevel?.replace("_", " ")}
                </Badge>
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 text-orange-500">
                <Flame className="h-6 w-6" />
                <span className="text-3xl font-bold">{user.streakDays}</span>
              </div>
              <p className="text-xs text-muted-foreground">day streak</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* XP Progress */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <span className="font-medium">Level {user.currentLevel} — {levelTitle}</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {user.totalXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP
            </span>
          </div>
          <Progress value={xpProgress} className="h-3" />
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Star className="h-5 w-5 text-amber-400" />}
          value={user.totalXp.toLocaleString()}
          label="Total XP"
        />
        <StatCard
          icon={<Clock className="h-5 w-5 text-blue-400" />}
          value={`${totalMinutes}`}
          label="Minutes Practiced"
        />
        <StatCard
          icon={<Zap className="h-5 w-5 text-primary" />}
          value={`${Number(completedLessons.count)}`}
          label="Lessons Completed"
        />
        <StatCard
          icon={<Trophy className="h-5 w-5 text-emerald-400" />}
          value={`${Number(achievementCount.count)}`}
          label="Achievements"
        />
      </div>

      {/* Practice Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="h-5 w-5" />
            Practice Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1">
            {generateLast90Days().map((date) => {
              const sessionData = recentSessions.find((s) => s.date === date);
              const count = sessionData ? Number(sessionData.count) : 0;
              const intensity =
                count === 0
                  ? "bg-muted"
                  : count <= 1
                  ? "bg-primary/30"
                  : count <= 3
                  ? "bg-primary/60"
                  : "bg-primary";

              return (
                <div
                  key={date}
                  className={`w-3 h-3 rounded-sm ${intensity}`}
                  title={`${date}: ${count} session${count !== 1 ? "s" : ""}`}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
            <span>Less</span>
            <div className="w-3 h-3 rounded-sm bg-muted" />
            <div className="w-3 h-3 rounded-sm bg-primary/30" />
            <div className="w-3 h-3 rounded-sm bg-primary/60" />
            <div className="w-3 h-3 rounded-sm bg-primary" />
            <span>More</span>
          </div>
        </CardContent>
      </Card>

      {/* Member since */}
      <p className="text-sm text-muted-foreground text-center">
        Member since {new Date(user.createdAt).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })}
      </p>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6 text-center">
        <div className="flex justify-center mb-2">{icon}</div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}

function generateLast90Days(): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}
