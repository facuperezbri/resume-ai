import { RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "./score-ring";
import { SectionScoreCard } from "./section-score-card";
import { KeywordAnalysis } from "./keyword-analysis";
import { ATSCompatibility } from "./ats-compatibility";
import { SuggestionsList } from "./suggestions-list";
import type { CVScore } from "@/lib/types";

interface ScoreDashboardProps {
  score: CVScore;
  onRescore?: () => void;
  isRescoring?: boolean;
}

export function ScoreDashboard({ score, onRescore, isRescoring }: ScoreDashboardProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Overall Score</CardTitle>
            {onRescore && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRescore}
                disabled={isRescoring}
                className="gap-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRescoring ? "animate-spin" : ""}`} />
                {isRescoring ? "Analyzing..." : "Re-analyze"}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col items-center pb-4">
          <ScoreRing score={score.overall} size={140} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Section Scores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {score.section_scores.map((fb) => (
            <SectionScoreCard key={fb.section_name} feedback={fb} />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <ATSCompatibility ats={score.ats} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <KeywordAnalysis keywords={score.keywords} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <SuggestionsList suggestions={score.top_suggestions} />
        </CardContent>
      </Card>
    </div>
  );
}
