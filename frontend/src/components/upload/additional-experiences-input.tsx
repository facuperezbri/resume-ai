import { useState } from "react";
import { Briefcase, Plus, Trash2, ChevronDown, ChevronUp, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { enhanceExperience } from "@/lib/api";
import { sortExperiencesChronologically } from "@/lib/experience-sort";
import type { ExperienceEntry } from "@/lib/types";

interface AdditionalExperiencesInputProps {
  value: ExperienceEntry[];
  onChange: (entries: ExperienceEntry[]) => void;
  jobDescription?: string;
  userPrompt?: string;
  targetPositions?: string[];
}

function emptyEntry(): ExperienceEntry {
  return {
    job_title: "",
    company: "",
    location: null,
    start_date: "",
    end_date: null,
    bullets: [""],
  };
}

export function AdditionalExperiencesInput({
  value,
  onChange,
  jobDescription,
  userPrompt,
  targetPositions,
}: AdditionalExperiencesInputProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [enhancingIndex, setEnhancingIndex] = useState<number | null>(null);
  const { toast } = useToast();

  function update(index: number, patch: Partial<ExperienceEntry>) {
    const next = [...value];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  }

  function updateBullets(index: number, raw: string) {
    const bullets = raw.split("\n");
    update(index, { bullets });
  }

  function addEntry() {
    const next = [...value, emptyEntry()];
    onChange(next);
    setActiveIndex(next.length - 1);
    setExpanded(true);
  }

  function removeEntry(index: number) {
    onChange(value.filter((_, i) => i !== index));
    setActiveIndex(null);
  }

  async function improveWithAI(index: number) {
    const entry = value[index];
    if (!entry.job_title.trim() && !entry.company.trim() && entry.bullets.every((b) => !b.trim())) {
      toast("Fill in at least a job title, company, or one bullet first", "error");
      return;
    }

    setEnhancingIndex(index);
    try {
      const cleanedEntry: ExperienceEntry = {
        ...entry,
        bullets: entry.bullets.map((b) => b.trim()).filter((b) => b.length > 0),
      };
      const result = await enhanceExperience(cleanedEntry, {
        jobDescription,
        userPrompt,
        targetPositions,
      });
      if (!result.success || !result.data) {
        throw new Error(result.error || "Enhance failed");
      }

      const next = [...value];
      next[index] = result.data;
      const sorted = sortExperiencesChronologically(next);
      const newIndex = sorted.findIndex((e) => e === result.data);
      onChange(sorted);
      setActiveIndex(newIndex >= 0 ? newIndex : index);
      toast("Experience improved with AI", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Enhance failed", "error");
    } finally {
      setEnhancingIndex(null);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
      >
        <Briefcase className="h-4 w-4 text-muted-foreground" />
        <span>
          Additional Experiences{" "}
          <span className="text-muted-foreground font-normal">
            (optional{value.length > 0 ? ` — ${value.length}` : ""})
          </span>
        </span>
        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {expanded && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Jobs not in the PDF that should also be included in the analysis.
          </p>
          {value.map((entry, i) => {
            const isActive = activeIndex === i;
            const isEnhancing = enhancingIndex === i;
            return (
              <Card key={i} className="overflow-hidden">
                <div className="flex items-center">
                  <button
                    type="button"
                    className="flex-1 px-3 py-2 flex items-center gap-2 text-left hover:bg-muted/50 transition-colors"
                    onClick={() => setActiveIndex(isActive ? null : i)}
                  >
                    {isActive ? (
                      <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {entry.job_title || "New experience"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {entry.company}
                        {entry.start_date && ` · ${entry.start_date} – ${entry.end_date || "Present"}`}
                      </p>
                    </div>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeEntry(i)}
                    className="mr-2 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {isActive && (
                  <CardContent className="border-t space-y-2 pt-3">
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => improveWithAI(i)}
                        disabled={isEnhancing}
                      >
                        {isEnhancing ? (
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                        ) : (
                          <Sparkles className="h-3 w-3 mr-1" />
                        )}
                        {isEnhancing ? "Improving..." : "Improve with AI"}
                      </Button>
                    </div>
                    <Input
                      value={entry.job_title}
                      placeholder="Job title"
                      onChange={(e) => update(i, { job_title: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={entry.company}
                        placeholder="Company"
                        onChange={(e) => update(i, { company: e.target.value })}
                      />
                      <Input
                        value={entry.location ?? ""}
                        placeholder="Location"
                        onChange={(e) => update(i, { location: e.target.value || null })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={entry.start_date}
                        placeholder="Start date (e.g. Jan 2022)"
                        onChange={(e) => update(i, { start_date: e.target.value })}
                      />
                      <Input
                        value={entry.end_date ?? ""}
                        placeholder="End date (empty = Present)"
                        onChange={(e) => update(i, { end_date: e.target.value || null })}
                      />
                    </div>
                    <Textarea
                      value={entry.bullets.join("\n")}
                      placeholder={"One bullet per line\ne.g. Led migration of the payment service to TypeScript"}
                      className="min-h-[100px]"
                      onChange={(e) => updateBullets(i, e.target.value)}
                    />
                  </CardContent>
                )}
              </Card>
            );
          })}
          <Button type="button" variant="outline" size="sm" onClick={addEntry}>
            <Plus className="h-3 w-3 mr-1" /> Add experience
          </Button>
        </div>
      )}
    </div>
  );
}
