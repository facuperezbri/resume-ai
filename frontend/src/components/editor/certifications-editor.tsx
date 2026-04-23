import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { CertificationEntry } from "@/lib/types";

interface CertificationsEditorProps {
  original: CertificationEntry[];
  optimized: CertificationEntry[];
  onChange: (entries: CertificationEntry[]) => void;
}

export function CertificationsEditor({ original, optimized, onChange }: CertificationsEditorProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  function updateEntry(index: number, updates: Partial<CertificationEntry>) {
    const next = [...optimized];
    next[index] = { ...next[index], ...updates };
    onChange(next);
  }

  function addEntry() {
    const newEntry: CertificationEntry = { name: "", issuer: null, date: null };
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
                  <p className="text-sm font-medium truncate">{entry.name || "Untitled Certification"}</p>
                  {entry.issuer && (
                    <p className="text-xs text-muted-foreground truncate">{entry.issuer}{entry.date ? ` · ${entry.date}` : ""}</p>
                  )}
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
                        <p className="font-medium text-foreground">{orig.name}</p>
                        {orig.issuer && <p>{orig.issuer}</p>}
                        {orig.date && <p>{orig.date}</p>}
                      </div>
                    </div>
                  )}
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Optimized</p>
                    <div className="space-y-2">
                      <Input
                        value={entry.name}
                        onChange={(e) => updateEntry(i, { name: e.target.value })}
                        placeholder="Certification Name"
                      />
                      <Input
                        value={entry.issuer || ""}
                        onChange={(e) => updateEntry(i, { issuer: e.target.value || null })}
                        placeholder="Issuing Organization"
                      />
                      <Input
                        value={entry.date || ""}
                        onChange={(e) => updateEntry(i, { date: e.target.value || null })}
                        placeholder="Date (e.g. 2023)"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        );
      })}
      <Button variant="outline" size="sm" onClick={addEntry}>
        <Plus className="h-3 w-3 mr-1" /> Add Certification
      </Button>
    </div>
  );
}
