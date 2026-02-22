import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { practiceData, lessonTitle } = await req.json();

    // Get user info for context
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    const skillLevel = user?.skillLevel || "beginner";

    const prompt = `You are a friendly, encouraging guitar teacher analyzing a student's practice session.

Student Level: ${skillLevel}
${lessonTitle ? `Lesson: ${lessonTitle}` : "Free Practice Session"}

Practice Data:
- Duration: ${practiceData.durationSeconds} seconds
- Notes detected: ${practiceData.pitchCount}
- Unique notes played: ${practiceData.uniqueNotes?.join(", ") || "N/A"}
- Average volume level: ${((practiceData.avgVolume || 0) * 100).toFixed(0)}%

Provide:
1. A brief, encouraging overall assessment (2-3 sentences)
2. Specific praise for what they did well
3. The #1 thing to focus on improving (be specific and actionable)
4. A suggested mini-exercise to address their weakness
5. Motivational closing

Adjust your language complexity and encouragement style based on the student's level. For absolute beginners, be extra encouraging and celebrate small wins. For advanced players, be more technically specific and challenging. Keep it concise — about 150-200 words total.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    const feedback = textBlock ? textBlock.text : "Great practice session! Keep it up!";

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error("AI feedback error:", error);
    return NextResponse.json(
      { feedback: "Great practice session! Keep working on consistency and you'll see progress. Try to practice a little bit every day!" },
      { status: 200 }
    );
  }
}
