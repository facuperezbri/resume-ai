import { Badge } from "@/components/ui/badge";
import type { KeywordAnalysis as KeywordAnalysisType } from "@/lib/types";
import { ScoreRing } from "./score-ring";

export function KeywordAnalysis({ keywords }: { keywords: KeywordAnalysisType }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Keywords</h4>
        <ScoreRing score={keywords.keyword_density_score} size={40} />
      </div>
      {keywords.found_keywords.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Found</p>
          <div className="flex flex-wrap gap-1.5">
            {keywords.found_keywords.map((kw) => (
              <Badge key={kw} variant="success" className="text-xs">{kw}</Badge>
            ))}
          </div>
        </div>
      )}
      {keywords.missing_keywords.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Missing</p>
          <div className="flex flex-wrap gap-1.5">
            {keywords.missing_keywords.map((kw) => (
              <Badge key={kw} variant="warning" className="text-xs">{kw}</Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
