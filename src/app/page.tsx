import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Guitar, Mic, Brain, Trophy, ChevronRight, Music } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm fixed top-0 w-full z-50 bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Music className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">GuitarFlow</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">
                Get Started
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8">
            <Guitar className="h-4 w-4" />
            AI-Powered Guitar Learning
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold tracking-tight mb-6">
            Learn Guitar with{" "}
            <span className="text-primary">Real-Time AI</span> Feedback
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            From your very first strum to advanced mastery. GuitarFlow listens
            to you play, analyzes your technique, and guides you step by step —
            like having a personal guitar teacher available 24/7.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="text-lg px-8 py-6">
                Start Learning Free
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                I Have an Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 border-t border-border/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            Everything You Need to Master Guitar
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Whether you&apos;ve never held a guitar or you&apos;re looking to
            master advanced techniques, GuitarFlow adapts to your level.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<Mic className="h-8 w-8" />}
              title="Real-Time Audio Analysis"
              description="Play into your microphone and get instant feedback on pitch accuracy, timing, and technique."
            />
            <FeatureCard
              icon={<Brain className="h-8 w-8" />}
              title="AI-Powered Feedback"
              description="Get personalized, encouraging feedback from AI that understands your skill level and learning goals."
            />
            <FeatureCard
              icon={<Guitar className="h-8 w-8" />}
              title="Structured Learning Paths"
              description="Follow curated paths from absolute beginner to advanced, with theory seamlessly integrated."
            />
            <FeatureCard
              icon={<Trophy className="h-8 w-8" />}
              title="Gamified Progress"
              description="Earn XP, level up, unlock achievements, and maintain streaks to stay motivated on your journey."
            />
          </div>
        </div>
      </section>

      {/* Skill Levels Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Designed for Every Level
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <LevelCard
              level="Absolute Beginner"
              description="Never touched a guitar? Start here. Learn parts of the guitar, how to hold it, your first chords."
              color="text-emerald-400"
            />
            <LevelCard
              level="Beginner"
              description="Know the basics? Master open chords, strumming patterns, and play your first songs."
              color="text-blue-400"
            />
            <LevelCard
              level="Intermediate"
              description="Ready to level up? Tackle barre chords, fingerpicking, the CAGED system, and improvisation."
              color="text-purple-400"
            />
            <LevelCard
              level="Advanced"
              description="Push your limits with modes, jazz chords, sweep picking, composition, and complex solos."
              color="text-amber-400"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Guitar Journey?</h2>
          <p className="text-muted-foreground mb-8">
            Join GuitarFlow and let AI help you become the guitarist you&apos;ve
            always wanted to be.
          </p>
          <Link href="/signup">
            <Button size="lg" className="text-lg px-8 py-6">
              Get Started — It&apos;s Free
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Music className="h-5 w-5 text-primary" />
            <span>GuitarFlow</span>
          </div>
          <p>Built with AI. Made for guitarists.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-colors">
      <div className="text-primary mb-4">{icon}</div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function LevelCard({
  level,
  description,
  color,
}: {
  level: string;
  description: string;
  color: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h3 className={`font-semibold text-lg mb-2 ${color}`}>{level}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
