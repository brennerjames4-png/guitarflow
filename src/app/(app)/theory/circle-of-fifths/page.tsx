import { CircleOfFifths } from "@/components/theory/circle-of-fifths";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";

export default function CircleOfFifthsPage() {
  return (
    <div className="space-y-6">
      <Link href="/theory">
        <Button variant="ghost" size="sm">
          <ChevronLeft className="mr-1 h-4 w-4" />
          Theory Library
        </Button>
      </Link>
      <CircleOfFifths />
    </div>
  );
}
