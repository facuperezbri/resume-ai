import { CheckCircle2, XCircle } from "lucide-react";
import { ScoreRing } from "./score-ring";
import type { ATSAnalysis } from "@/lib/types";

export function ATSCompatibility({ ats }: { ats: ATSAnalysis }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">ATS Compatibility</h4>
        <ScoreRing score={ats.score} size={40} />
      </div>
      {ats.passed_checks.length > 0 && (
        <div className="space-y-1.5">
          {ats.passed_checks.map((check, i) => (
            <div key={i} className="flex items-start gap-2 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{check}</span>
            </div>
          ))}
        </div>
      )}
      {ats.issues.length > 0 && (
        <div className="space-y-1.5">
          {ats.issues.map((issue, i) => (
            <div key={i} className="flex items-start gap-2 text-xs">
              <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{issue}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
