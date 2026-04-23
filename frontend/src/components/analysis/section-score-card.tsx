import { Progress } from "@/components/ui/progress";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { SectionFeedback } from "@/lib/types";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

function getScoreColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getScoreTooltip(score: number): string {
  if (score >= 80) return "Excellent (80–100)";
  if (score >= 60) return "Good (60–79)";
  if (score >= 40) return "Fair (40–59)";
  return "Needs work (0–39)";
}

export function SectionScoreCard({ feedback }: { feedback: SectionFeedback }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-2">
      <button
        className="w-full flex items-center justify-between text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-sm font-medium capitalize truncate">{feedback.section_name.replace(/_/g, " ")}</span>
          <Progress
            value={feedback.score}
            className="flex-1 max-w-[120px]"
            indicatorClassName={getScoreColor(feedback.score)}
          />
          <Tooltip content={getScoreTooltip(feedback.score)}>
            <span className={cn("text-sm font-semibold tabular-nums w-8 text-right cursor-default",
              feedback.score >= 80 ? "text-emerald-600 dark:text-emerald-400" :
              feedback.score >= 60 ? "text-amber-600 dark:text-amber-400" :
              "text-red-600 dark:text-red-400"
            )}>
              {feedback.score}
            </span>
          </Tooltip>
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground ml-2 shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground ml-2 shrink-0" />}
      </button>
      {expanded && (
        <div className="pl-0 space-y-2 text-sm animate-slide-down">
          <p className="text-muted-foreground">{feedback.feedback}</p>
          {feedback.suggestions.length > 0 && (
            <ul className="space-y-1">
              {feedback.suggestions.map((s, i) => (
                <li key={i} className="flex gap-2 text-muted-foreground">
                  <span className="text-primary shrink-0">-</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
