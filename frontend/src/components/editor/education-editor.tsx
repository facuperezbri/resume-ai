import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { EducationEntry } from "@/lib/types";

interface EducationEditorProps {
  original: EducationEntry[];
  optimized: EducationEntry[];
  onChange: (entries: EducationEntry[]) => void;
}

export function EducationEditor({ original, optimized, onChange }: EducationEditorProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  function updateEntry(index: number, updates: Partial<EducationEntry>) {
    const next = [...optimized];
    next[index] = { ...next[index], ...updates };
    onChange(next);
  }

  function updateDetail(entryIndex: number, detailIndex: number, value: string) {
    const next = [...optimized];
    const details = [...next[entryIndex].details];
    details[detailIndex] = value;
    next[entryIndex] = { ...next[entryIndex], details };
    onChange(next);
  }

  function addDetail(entryIndex: number) {
    const next = [...optimized];
    next[entryIndex] = {
      ...next[entryIndex],
      details: [...next[entryIndex].details, ""],
    };
    onChange(next);
  }

  function removeDetail(entryIndex: number, detailIndex: number) {
    const next = [...optimized];
    const details = next[entryIndex].details.filter((_, i) => i !== detailIndex);
    next[entryIndex] = { ...next[entryIndex], details };
    onChange(next);
  }

  function addEntry() {
    const newEntry: EducationEntry = {
      degree: "",
      institution: "",
      location: null,
      start_date: null,
      end_date: null,
      gpa: null,
      details: [],
    };
    onChange([...optimized, newEntry]);
    setActiveIndex(optimized.length);
  }

  function removeEntry(index: number) {
    onChange(optimized.filter((_, i) => i !== index));
    setActiveIndex(null);
  }

  return (
    <div className="space-y-4">
      {optimized.map((entry, i) => {
        const orig = original[i];
        const isActive = activeIndex === i;

        return (
          <Card key={i} className="overflow-hidden">
            <div className="flex items-center">
              <button
                className="flex-1 px-4 py-3 flex items-center gap-3 text-left hover:bg-muted/50 transition-colors"
                onClick={() => setActiveIndex(isActive ? null : i)}
              >
                {isActive ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{entry.degree || "Untitled Degree"}</p>
                  <p className="text-xs text-muted-foreground truncate">{entry.institution}</p>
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
                  {orig && (
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</p>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">{orig.degree}</p>
                        <p>{orig.institution}</p>
                        {orig.location && <p>{orig.location}</p>}
                        {(orig.start_date || orig.end_date) && (
                          <p>{orig.start_date} – {orig.end_date}</p>
                        )}
                        {orig.gpa && <p>GPA: {orig.gpa}</p>}
                        {orig.details.length > 0 && (
                          <ul className="list-disc pl-4 space-y-1">
                            {orig.details.map((d, j) => <li key={j}>{d}</li>)}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Optimized</p>
                    <div className="space-y-2">
                      <Input
                        value={entry.degree}
                        onChange={(e) => updateEntry(i, { degree: e.target.value })}
                        placeholder="Degree"
                      />
                      <Input
                        value={entry.institution}
                        onChange={(e) => updateEntry(i, { institution: e.target.value })}
                        placeholder="Institution"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={entry.location || ""}
                          onChange={(e) => updateEntry(i, { location: e.target.value || null })}
                          placeholder="Location"
                        />
                        <Input
                          value={entry.gpa || ""}
                          onChange={(e) => updateEntry(i, { gpa: e.target.value || null })}
                          placeholder="GPA"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={entry.start_date || ""}
                          onChange={(e) => updateEntry(i, { start_date: e.target.value || null })}
                          placeholder="Start Date"
                        />
                        <Input
                          value={entry.end_date || ""}
                          onChange={(e) => updateEntry(i, { end_date: e.target.value || null })}
                          placeholder="End Date"
                        />
                      </div>
                      {entry.details.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-muted-foreground">Details</p>
                          {entry.details.map((detail, j) => (
                            <div key={j} className="flex gap-2">
                              <Input
                                value={detail}
                                onChange={(e) => updateDetail(i, j, e.target.value)}
                              />
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeDetail(i, j)}
                                className="shrink-0 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                      <Button variant="outline" size="sm" onClick={() => addDetail(i)}>
                        <Plus className="h-3 w-3 mr-1" /> Add Detail
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        );
      })}
      <Button variant="outline" size="sm" onClick={addEntry}>
        <Plus className="h-3 w-3 mr-1" /> Add Education
      </Button>
    </div>
  );
}
