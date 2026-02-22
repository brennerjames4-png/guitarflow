import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  date,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";

// Enums
export const skillLevelEnum = pgEnum("skill_level", [
  "absolute_beginner",
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

export const lessonTypeEnum = pgEnum("lesson_type", [
  "theory",
  "technique",
  "song",
  "exercise",
  "ear_training",
]);

export const progressStatusEnum = pgEnum("progress_status", [
  "locked",
  "available",
  "in_progress",
  "completed",
  "mastered",
]);

export const theoryCategoryEnum = pgEnum("theory_category", [
  "notes",
  "scales",
  "chords",
  "rhythm",
  "intervals",
  "keys",
  "progressions",
  "modes",
  "ear_training",
]);

// Users
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  name: varchar("name", { length: 255 }),
  emailVerified: timestamp("email_verified"),
  image: varchar("image", { length: 500 }),
  passwordHash: varchar("password_hash", { length: 255 }),
  displayName: varchar("display_name", { length: 255 }),
  avatarUrl: varchar("avatar_url", { length: 500 }),
  skillLevel: skillLevelEnum("skill_level").default("absolute_beginner"),
  totalXp: integer("total_xp").default(0).notNull(),
  currentLevel: integer("current_level").default(1).notNull(),
  streakDays: integer("streak_days").default(0).notNull(),
  lastPracticeDate: date("last_practice_date"),
  onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// NextAuth accounts (for OAuth) — column names must match @auth/drizzle-adapter expected snake_case
export const accounts = pgTable("accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 255 }).notNull(),
  provider: varchar("provider", { length: 255 }).notNull(),
  providerAccountId: varchar("providerAccountId", { length: 255 }).notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: varchar("token_type", { length: 255 }),
  scope: varchar("scope", { length: 255 }),
  id_token: text("id_token"),
  session_state: varchar("session_state", { length: 255 }),
});

// NextAuth sessions
export const sessions = pgTable("sessions", {
  sessionToken: varchar("sessionToken", { length: 255 }).primaryKey(),
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires").notNull(),
});

// NextAuth verification tokens
export const verificationTokens = pgTable("verification_tokens", {
  identifier: varchar("identifier", { length: 255 }).notNull(),
  token: varchar("token", { length: 255 }).unique().notNull(),
  expires: timestamp("expires").notNull(),
});

// Learning Paths
export const learningPaths = pgTable("learning_paths", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  skillLevel: skillLevelEnum("skill_level").notNull(),
  orderIndex: integer("order_index").notNull(),
  icon: varchar("icon", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Lessons
export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  learningPathId: uuid("learning_path_id")
    .notNull()
    .references(() => learningPaths.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  content: jsonb("content"),
  lessonType: lessonTypeEnum("lesson_type").notNull(),
  difficulty: integer("difficulty").notNull(),
  xpReward: integer("xp_reward").notNull(),
  orderIndex: integer("order_index").notNull(),
  requiredLessonId: uuid("required_lesson_id"),
  audioReferenceUrl: varchar("audio_reference_url", { length: 500 }),
  tablature: jsonb("tablature"),
  chordDiagrams: jsonb("chord_diagrams"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User Progress
export const userProgress = pgTable("user_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  status: progressStatusEnum("status").default("locked").notNull(),
  bestScore: integer("best_score").default(0),
  attempts: integer("attempts").default(0).notNull(),
  xpEarned: integer("xp_earned").default(0).notNull(),
  lastAttemptAt: timestamp("last_attempt_at"),
  completedAt: timestamp("completed_at"),
  feedbackHistory: jsonb("feedback_history"),
});

// Practice Sessions
export const practiceSessions = pgTable("practice_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").references(() => lessons.id, {
    onDelete: "set null",
  }),
  durationSeconds: integer("duration_seconds").notNull(),
  score: integer("score"),
  aiFeedback: jsonb("ai_feedback"),
  audioAnalysis: jsonb("audio_analysis"),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

// Achievements
export const achievements = pgTable("achievements", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  xpReward: integer("xp_reward").default(0).notNull(),
  condition: jsonb("condition"),
});

// User Achievements
export const userAchievements = pgTable("user_achievements", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  achievementId: uuid("achievement_id")
    .notNull()
    .references(() => achievements.id, { onDelete: "cascade" }),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

// Theory Topics
export const theoryTopics = pgTable("theory_topics", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  category: theoryCategoryEnum("category").notNull(),
  content: jsonb("content"),
  skillLevel: skillLevelEnum("skill_level").notNull(),
  relatedLessons: jsonb("related_lessons"),
  orderIndex: integer("order_index").notNull(),
});

// Type exports for use throughout the app
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type LearningPath = typeof learningPaths.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type PracticeSession = typeof practiceSessions.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type TheoryTopic = typeof theoryTopics.$inferSelect;
