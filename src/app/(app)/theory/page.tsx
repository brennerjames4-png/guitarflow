import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { theoryTopics } from "@/lib/db/schema";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, GraduationCap } from "lucide-react";

const categoryIcons: Record<string, string> = {
  notes: "🎵",
  scales: "🎹",
  chords: "🎸",
  rhythm: "🥁",
  intervals: "📏",
  keys: "🔑",
  progressions: "🔄",
  modes: "🌈",
  ear_training: "👂",
};

export default async function TheoryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const topics = await db
    .select()
    .from(theoryTopics)
    .orderBy(theoryTopics.orderIndex);

  // Group by category
  const grouped = topics.reduce((acc, topic) => {
    if (!acc[topic.category]) acc[topic.category] = [];
    acc[topic.category].push(topic);
    return acc;
  }, {} as Record<string, typeof topics>);

  const categoryOrder = [
    "notes",
    "intervals",
    "scales",
    "chords",
    "keys",
    "progressions",
    "rhythm",
    "modes",
    "ear_training",
  ];

  const categoryLabels: Record<string, string> = {
    notes: "Notes & Musical Alphabet",
    intervals: "Intervals",
    scales: "Scales",
    chords: "Chords",
    keys: "Keys & Key Signatures",
    progressions: "Chord Progressions",
    rhythm: "Rhythm & Time Signatures",
    modes: "Modes",
    ear_training: "Ear Training",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-primary" />
          Music Theory Library
        </h1>
        <p className="text-muted-foreground mt-1">
          Explore music theory concepts. These are always accessible alongside
          your lessons.
        </p>
      </div>

      {/* Interactive Tools Quick Links */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link href="/theory/fretboard">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
            <CardContent className="pt-6 text-center">
              <span className="text-3xl mb-2 block">🎸</span>
              <h3 className="font-semibold">Interactive Fretboard</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Explore scales and notes across the fretboard
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/theory/circle-of-fifths">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
            <CardContent className="pt-6 text-center">
              <span className="text-3xl mb-2 block">🔄</span>
              <h3 className="font-semibold">Circle of Fifths</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Understand key relationships visually
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/theory/chord-builder">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
            <CardContent className="pt-6 text-center">
              <span className="text-3xl mb-2 block">🏗️</span>
              <h3 className="font-semibold">Chord Builder</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Build chords from root notes and see them on the fretboard
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Theory Topics by Category */}
      {categoryOrder.map((category) => {
        const categoryTopics = grouped[category];
        if (!categoryTopics?.length) return null;

        return (
          <div key={category}>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span>{categoryIcons[category] || "📖"}</span>
              {categoryLabels[category] || category}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryTopics.map((topic) => (
                <Link key={topic.id} href={`/theory/${topic.id}`}>
                  <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{topic.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Badge variant="outline" className="text-xs">
                        {topic.skillLevel?.replace("_", " ")}
                      </Badge>
                      <div className="flex items-center justify-end mt-2 text-sm text-primary">
                        Read
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        );
      })}

      {topics.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Theory content is being prepared. In the meantime, try the
              interactive tools above!
            </p>
            <Link href="/theory/fretboard">
              <Button>Explore the Fretboard</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
