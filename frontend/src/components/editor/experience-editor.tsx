import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { enhanceExperience } from "@/lib/api";
import { sortExperiencesChronologically } from "@/lib/experience-sort";
import type { ExperienceEntry } from "@/lib/types";

interface EnhanceContext {
  jobDescription?: string;
  userPrompt?: string;
  targetPositions?: string[];
  language?: string;
}

interface ExperienceEditorProps {
  original: ExperienceEntry[];
  optimized: ExperienceEntry[];
  onChange: (entries: ExperienceEntry[]) => void;
  enhanceContext?: EnhanceContext;
}

export function ExperienceEditor({ original, optimized, onChange, enhanceContext }: ExperienceEditorProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [enhancingIndex, setEnhancingIndex] = useState<number | null>(null);
  const { toast } = useToast();

  function updateEntry(index: number, updates: Partial<ExperienceEntry>) {
    const next = [...optimized];
    next[index] = { ...next[index], ...updates };
    onChange(next);
  }

  function updateBullet(entryIndex: number, bulletIndex: number, value: string) {
    const next = [...optimized];
    const bullets = [...next[entryIndex].bullets];
    bullets[bulletIndex] = value;
    next[entryIndex] = { ...next[entryIndex], bullets };
    onChange(next);
  }

  function addBullet(entryIndex: number) {
    const next = [...optimized];
    next[entryIndex] = {
      ...next[entryIndex],
      bullets: [...next[entryIndex].bullets, ""],
    };
    onChange(next);
  }

  function removeBullet(entryIndex: number, bulletIndex: number) {
    const next = [...optimized];
    const bullets = next[entryIndex].bullets.filter((_, i) => i !== bulletIndex);
    next[entryIndex] = { ...next[entryIndex], bullets };
    onChange(next);
  }

  function addEntry() {
    const newEntry: ExperienceEntry = {
      job_title: "",
      company: "",
      location: null,
      start_date: "",
      end_date: null,
      bullets: [""],
    };
    onChange([...optimized, newEntry]);
    setActiveIndex(optimized.length);
  }

  function removeEntry(index: number) {
    onChange(optimized.filter((_, i) => i !== index));
    setActiveIndex(null);
  }

  async function improveWithAI(index: number) {
    const entry = optimized[index];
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
      const result = await enhanceExperience(cleanedEntry, enhanceContext);
      if (!result.success || !result.data) {
        throw new Error(result.error || "Enhance failed");
      }

      const next = [...optimized];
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
    <div className="space-y-4">
      {optimized.map((entry, i) => {
        const orig = original[i];
        const isActive = activeIndex === i;
        const isEnhancing = enhancingIndex === i;

        return (
          <Card key={i} className="overflow-hidden">
            <div className="flex items-center">
              <button
                className="flex-1 px-4 py-3 flex items-center gap-3 text-left hover:bg-muted/50 transition-colors"
                onClick={() => setActiveIndex(isActive ? null : i)}
              >
                {isActive ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{entry.job_title || "Untitled Position"}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {entry.company} {entry.start_date && `· ${entry.start_date} – ${entry.end_date || "Present"}`}
                  </p>
                </div>
              </button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeEntry(i)}
                className="mr-2 shrink-0 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            {isActive && (
              <CardContent className="border-t space-y-4 animate-slide-down">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Original (read-only) */}
                  {orig && (
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</p>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p><span className="font-medium text-foreground">{orig.job_title}</span> at {orig.company}</p>
                        {orig.location && <p>{orig.location}</p>}
                        <p>{orig.start_date} – {orig.end_date || "Present"}</p>
                        <ul className="space-y-1 list-disc pl-4">
                          {orig.bullets.map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Optimized (editable) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Optimized</p>
                      <Button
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
                    <div className="space-y-2">
                      <Input
                        value={entry.job_title}
                        onChange={(e) => updateEntry(i, { job_title: e.target.value })}
                        placeholder="Job Title"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={entry.company}
                          onChange={(e) => updateEntry(i, { company: e.target.value })}
                          placeholder="Company"
                        />
                        <Input
                          value={entry.location || ""}
                          onChange={(e) => updateEntry(i, { location: e.target.value || null })}
                          placeholder="Location"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={entry.start_date}
                          onChange={(e) => updateEntry(i, { start_date: e.target.value })}
                          placeholder="Start Date"
                        />
                        <Input
                          value={entry.end_date || ""}
                          onChange={(e) => updateEntry(i, { end_date: e.target.value || null })}
                          placeholder="End Date (or empty for Present)"
                        />
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">Bullets</p>
                        {entry.bullets.map((bullet, j) => (
                          <div key={j} className="flex gap-2">
                            <Textarea
                              value={bullet}
                              onChange={(e) => updateBullet(i, j, e.target.value)}
                              className="min-h-[60px]"
                              rows={2}
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeBullet(i, j)}
                              className="shrink-0 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button variant="outline" size="sm" onClick={() => addBullet(i)}>
                          <Plus className="h-3 w-3 mr-1" /> Add Bullet
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        );
      })}
      <Button variant="outline" size="sm" onClick={addEntry}>
        <Plus className="h-3 w-3 mr-1" /> Add Experience
      </Button>
    </div>
  );
}
