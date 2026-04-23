import { Upload, Brain, Pencil, Download, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Step } from "@/lib/types";

const steps: { id: string; label: string; icon: typeof Upload }[] = [
  { id: "upload", label: "Upload", icon: Upload },
  { id: "analyzing", label: "Analyze", icon: Brain },
  { id: "editing", label: "Edit", icon: Pencil },
  { id: "complete", label: "Download", icon: Download },
];

const stepOrder: Record<string, number> = {
  upload: 0,
  analyzing: 1,
  editing: 2,
  generating: 3,
  complete: 3,
};

export function Stepper({ currentStep }: { currentStep: Step }) {
  const currentIndex = stepOrder[currentStep] ?? 0;
  const isGenerating = currentStep === "generating";

  return (
    <div className="flex items-center justify-center gap-1 py-6">
      {steps.map((step, i) => {
        const isCompleted = i < currentIndex;
        const isCurrent = i === currentIndex;
        const Icon = step.icon;
        // Show spinner on the Download step while generating
        const showSpinner = isGenerating && i === 3;

        return (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors",
                  isCompleted && "bg-primary text-primary-foreground",
                  isCurrent && "bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-2 ring-offset-background",
                  !isCompleted && !isCurrent && "bg-muted text-muted-foreground"
                )}
              >
                {showSpinner ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span
                className={cn(
                  "text-sm font-medium hidden sm:inline",
                  isCurrent ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "mx-3 h-px w-12 sm:w-20",
                  i < currentIndex ? "bg-primary" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
