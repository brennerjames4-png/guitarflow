"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Music, ChevronRight, ChevronLeft, Guitar, Sparkles } from "lucide-react";
import type { SkillLevel } from "@/stores/user-store";

type OnboardingStep = "welcome" | "q1" | "q2" | "q3" | "q4" | "result";

interface Answers {
  experience: string;
  tablature: string;
  chordProgression: string;
  guitar: string;
}

function determineSkillLevel(answers: Answers): SkillLevel {
  const scores: Record<string, number> = {
    experience: 0,
    tablature: 0,
    chordProgression: 0,
  };

  // Experience scoring
  switch (answers.experience) {
    case "a": scores.experience = 0; break;
    case "b": scores.experience = 1; break;
    case "c": scores.experience = 2; break;
    case "d": scores.experience = 3; break;
    case "e": scores.experience = 4; break;
  }

  // Tab reading scoring
  switch (answers.tablature) {
    case "a": scores.tablature = 0; break;
    case "b": scores.tablature = 1; break;
    case "c": scores.tablature = 2; break;
    case "d": scores.tablature = 3; break;
  }

  // Chord progression scoring
  switch (answers.chordProgression) {
    case "a": scores.chordProgression = 0; break;
    case "b": scores.chordProgression = 1; break;
    case "c": scores.chordProgression = 2; break;
    case "d": scores.chordProgression = 3; break;
  }

  const total = scores.experience + scores.tablature + scores.chordProgression;

  if (total <= 2) return "absolute_beginner";
  if (total <= 4) return "beginner";
  if (total <= 7) return "intermediate";
  if (total <= 9) return "advanced";
  return "expert";
}

const skillLevelLabels: Record<SkillLevel, string> = {
  absolute_beginner: "Absolute Beginner",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

const skillLevelDescriptions: Record<SkillLevel, string> = {
  absolute_beginner:
    "We'll start from the very basics — how to hold the guitar, string names, and your first chord. No experience needed!",
  beginner:
    "You know a little bit! We'll build on that with open chords, strumming patterns, and easy songs.",
  intermediate:
    "Time to level up! We'll work on barre chords, fingerpicking, the CAGED system, and improvisation.",
  advanced:
    "Let's push your skills further with modes, jazz chords, advanced techniques, and complex theory.",
  expert:
    "You're already skilled! We'll focus on mastery-level techniques, composition, and advanced concepts.",
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [answers, setAnswers] = useState<Answers>({
    experience: "",
    tablature: "",
    chordProgression: "",
    guitar: "",
  });
  const [saving, setSaving] = useState(false);

  const steps: OnboardingStep[] = ["welcome", "q1", "q2", "q3", "q4", "result"];
  const currentIndex = steps.indexOf(step);
  const progressPercent = (currentIndex / (steps.length - 1)) * 100;

  function nextStep() {
    const next = steps[currentIndex + 1];
    if (next) setStep(next);
  }

  function prevStep() {
    const prev = steps[currentIndex - 1];
    if (prev) setStep(prev);
  }

  async function completeOnboarding() {
    setSaving(true);
    const skillLevel = determineSkillLevel(answers);

    try {
      await fetch("/api/user/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillLevel,
          answers,
        }),
      });
      router.push("/dashboard");
      router.refresh();
    } catch {
      // Still redirect on error, we'll use default skill level
      router.push("/dashboard");
    } finally {
      setSaving(false);
    }
  }

  const determinedLevel = determineSkillLevel(answers);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-lg">
        <Progress value={progressPercent} className="mb-8 h-2" />

        {step === "welcome" && (
          <Card>
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <Music className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-3xl">Welcome to GuitarFlow!</CardTitle>
              <CardDescription className="text-base mt-2">
                Let&apos;s figure out where you are on your guitar journey so we
                can create the perfect learning path for you.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={nextStep} className="w-full" size="lg">
                Let&apos;s Go
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "q1" && (
          <QuestionCard
            number={1}
            total={4}
            question="What's your relationship with the guitar?"
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={!!answers.experience}
          >
            <RadioGroup
              value={answers.experience}
              onValueChange={(val) =>
                setAnswers({ ...answers, experience: val })
              }
              className="space-y-3"
            >
              <RadioOption value="a" label="I've never touched one — total beginner!" />
              <RadioOption value="b" label="I've held one, maybe strummed a bit" />
              <RadioOption value="c" label="I know a few chords and can play simple songs" />
              <RadioOption value="d" label="I'm comfortable playing and want to level up" />
              <RadioOption value="e" label="I play regularly and want to master advanced techniques" />
            </RadioGroup>
          </QuestionCard>
        )}

        {step === "q2" && (
          <QuestionCard
            number={2}
            total={4}
            question="Can you read guitar tablature (tabs)?"
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={!!answers.tablature}
          >
            <RadioGroup
              value={answers.tablature}
              onValueChange={(val) =>
                setAnswers({ ...answers, tablature: val })
              }
              className="space-y-3"
            >
              <RadioOption value="a" label="What's tablature?" />
              <RadioOption value="b" label="I've seen it but don't really understand it" />
              <RadioOption value="c" label="Yes, I can follow tabs" />
              <RadioOption value="d" label="Yes, and I can read standard notation too" />
            </RadioGroup>
          </QuestionCard>
        )}

        {step === "q3" && (
          <QuestionCard
            number={3}
            total={4}
            question="Do you know what a chord progression is?"
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={!!answers.chordProgression}
          >
            <RadioGroup
              value={answers.chordProgression}
              onValueChange={(val) =>
                setAnswers({ ...answers, chordProgression: val })
              }
              className="space-y-3"
            >
              <RadioOption value="a" label="No idea" />
              <RadioOption value="b" label="I've heard the term" />
              <RadioOption value="c" label="Yes, I know common ones like I-IV-V" />
              <RadioOption value="d" label="Yes, I understand the theory behind them" />
            </RadioGroup>
          </QuestionCard>
        )}

        {step === "q4" && (
          <QuestionCard
            number={4}
            total={4}
            question="Do you own a guitar right now?"
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={!!answers.guitar}
          >
            <RadioGroup
              value={answers.guitar}
              onValueChange={(val) => setAnswers({ ...answers, guitar: val })}
              className="space-y-3"
            >
              <RadioOption value="a" label="No, not yet" />
              <RadioOption value="b" label="Yes, acoustic" />
              <RadioOption value="c" label="Yes, electric" />
              <RadioOption value="d" label="Yes, both" />
            </RadioGroup>
          </QuestionCard>
        )}

        {step === "result" && (
          <Card>
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Your Learning Path is Ready!</CardTitle>
              <CardDescription className="text-base mt-2">
                Based on your answers, we&apos;ve set you up as:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Guitar className="h-6 w-6 text-primary" />
                  <span className="text-2xl font-bold text-primary">
                    {skillLevelLabels[determinedLevel]}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {skillLevelDescriptions[determinedLevel]}
                </p>
              </div>

              {answers.guitar === "a" && (
                <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-4">
                  <p className="text-sm font-medium mb-1">Don&apos;t have a guitar yet?</p>
                  <p className="text-sm text-muted-foreground">
                    No worries! You can still explore theory lessons, read tabs,
                    and learn about the instrument while you get one.
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="outline" onClick={prevStep} className="flex-1">
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  onClick={completeOnboarding}
                  className="flex-1"
                  disabled={saving}
                >
                  {saving ? "Setting up..." : "Start Learning"}
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function QuestionCard({
  number,
  total,
  question,
  children,
  onNext,
  onPrev,
  canProceed,
}: {
  number: number;
  total: number;
  question: string;
  children: React.ReactNode;
  onNext: () => void;
  onPrev: () => void;
  canProceed: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>
          Question {number} of {total}
        </CardDescription>
        <CardTitle className="text-xl">{question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {children}
        <div className="flex gap-3">
          <Button variant="outline" onClick={onPrev} className="flex-1">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button onClick={onNext} className="flex-1" disabled={!canProceed}>
            Next
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function RadioOption({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-muted/50 transition-colors cursor-pointer">
      <RadioGroupItem value={value} id={`option-${value}`} />
      <Label htmlFor={`option-${value}`} className="cursor-pointer flex-1">
        {label}
      </Label>
    </div>
  );
}
