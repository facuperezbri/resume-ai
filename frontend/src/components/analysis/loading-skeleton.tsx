import { useEffect, useState } from "react";
import { FileText, Search, BarChart2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { icon: FileText, label: "Reading your CV..." },
  { icon: Search, label: "Analyzing content..." },
  { icon: BarChart2, label: "Scoring sections..." },
  { icon: Sparkles, label: "Generating optimized version..." },
];

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function LoadingSkeleton() {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
    }, 5000);

    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) return p;
        return p + 0.5;
      });
    }, 150);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  const CurrentIcon = STEPS[stepIndex].icon;

  return (
    <div className="mx-auto max-w-3xl w-full space-y-6">
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="relative flex items-center justify-center h-14 w-14 rounded-full bg-primary/10">
          <CurrentIcon className="h-7 w-7 text-primary animate-fade-in" key={stepIndex} />
        </div>
        <div className="text-center space-y-2">
          <p className="text-lg font-medium animate-fade-in" key={stepIndex}>
            {STEPS[stepIndex].label}
          </p>
          <p className="text-sm text-muted-foreground">
            This may take 15–30 seconds.
          </p>
        </div>
        {/* Progress bar */}
        <div className="w-64 h-1 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        {/* Step indicators */}
        <div className="flex items-center gap-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i <= stepIndex ? "bg-primary w-4" : "bg-muted w-1.5"
              )}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <Skeleton className="h-[300px] w-full rounded-xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-[180px] w-full rounded-xl" />
          <Skeleton className="h-[160px] w-full rounded-xl" />
          <Skeleton className="h-[120px] w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
