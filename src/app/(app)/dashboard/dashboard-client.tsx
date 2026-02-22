"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Flame,
  Mic,
  ChevronRight,
  Trophy,
  Zap,
  Clock,
  Star,
} from "lucide-react";
import { getXpForLevel, getLevelTitle } from "@/stores/user-store";
import type { LearningPath } from "@/lib/db/schema";

interface DashboardProps {
  user: {
    displayName: string;
    skillLevel: string;
    totalXp: number;
    currentLevel: number;
    streakDays: number;
    lastPracticeDate: string | null;
  };
  recentSessions: {
    id: string;
    score: number | null;
    durationSeconds: number;
    recordedAt: string;
    lessonTitle: string;
  }[];
  continueLesson: {
    lessonId: string;
    lessonTitle: string;
    pathTitle: string;
    pathId: string;
  } | null;
  completedLessons: number;
  totalLessons: number;
  paths: LearningPath[];
}

export function DashboardClient({
  user,
  recentSessions,
  continueLesson,
  completedLessons,
  totalLessons,
  paths,
}: DashboardProps) {
  const currentLevelXp = getXpForLevel(user.currentLevel);
  const nextLevelXp = getXpForLevel(user.currentLevel + 1);
  const xpProgress = nextLevelXp > currentLevelXp
    ? ((user.totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100
    : 100;
  const levelTitle = getLevelTitle(user.currentLevel);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user.displayName}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Ready to practice today? Let&apos;s keep that streak going.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Zap className="h-5 w-5 text-primary" />}
          label="Level"
          value={`${user.currentLevel}`}
          subtext={levelTitle}
        />
        <StatCard
          icon={<Star className="h-5 w-5 text-amber-400" />}
          label="Total XP"
          value={user.totalXp.toLocaleString()}
          subtext="experience points"
        />
        <StatCard
          icon={<Flame className="h-5 w-5 text-orange-500" />}
          label="Streak"
          value={`${user.streakDays}`}
          subtext={user.streakDays === 1 ? "day" : "days"}
        />
        <StatCard
          icon={<Trophy className="h-5 w-5 text-emerald-400" />}
          label="Completed"
          value={`${completedLessons}`}
          subtext={`of ${totalLessons || "?"} lessons`}
        />
      </div>

      {/* XP Progress */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Level {user.currentLevel}</Badge>
              <span className="text-sm text-muted-foreground">{levelTitle}</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {user.totalXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP
            </span>
          </div>
          <Progress value={xpProgress} className="h-3" />
        </CardContent>
      </Card>

      {/* Continue Learning / Quick Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Continue Learning */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Continue Learning
            </CardTitle>
          </CardHeader>
          <CardContent>
            {continueLesson ? (
              <div className="space-y-3">
                <div>
                  <p className="font-medium">{continueLesson.lessonTitle}</p>
                  <p className="text-sm text-muted-foreground">
                    {continueLesson.pathTitle}
                  </p>
                </div>
                <Link
                  href={`/learn/${continueLesson.pathId}/${continueLesson.lessonId}`}
                >
                  <Button className="w-full">
                    Continue Lesson
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Start your first lesson to begin your guitar journey!
                </p>
                <Link href="/learn">
                  <Button className="w-full">
                    Browse Learning Paths
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/practice" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Mic className="mr-3 h-5 w-5 text-primary" />
                Free Practice
              </Button>
            </Link>
            <Link href="/tuner" className="block">
              <Button variant="outline" className="w-full justify-start">
                <svg
                  className="mr-3 h-5 w-5 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                Tune Your Guitar
              </Button>
            </Link>
            <Link href="/theory" className="block">
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="mr-3 h-5 w-5 text-primary" />
                Theory Library
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Learning Paths */}
      {paths.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Learning Paths</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {paths.map((path) => (
                <Link key={path.id} href={`/learn/${path.id}`}>
                  <div className="border border-border rounded-lg p-4 hover:border-primary/50 transition-colors">
                    <div className="text-2xl mb-2">{path.icon || "📚"}</div>
                    <h3 className="font-medium">{path.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {path.description}
                    </p>
                    <Badge variant="outline" className="mt-2">
                      {path.skillLevel?.replace("_", " ")}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Practice Sessions */}
      {recentSessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Practice
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div>
                    <p className="font-medium text-sm">{session.lessonTitle}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(session.recordedAt).toLocaleDateString()} ·{" "}
                      {Math.round(session.durationSeconds / 60)} min
                    </p>
                  </div>
                  {session.score !== null && (
                    <Badge
                      variant={
                        session.score >= 80
                          ? "default"
                          : session.score >= 60
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {session.score}%
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  subtext,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          {icon}
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{subtext}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
