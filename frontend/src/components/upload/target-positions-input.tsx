import { useState } from "react";
import { Target, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TargetPositionsInputProps {
  value: string[];
  onChange: (positions: string[]) => void;
}

export function TargetPositionsInput({ value, onChange }: TargetPositionsInputProps) {
  const [draft, setDraft] = useState("");

  function add() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (value.includes(trimmed)) {
      setDraft("");
      return;
    }
    onChange([...value, trimmed]);
    setDraft("");
  }

  function remove(position: string) {
    onChange(value.filter((p) => p !== position));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Target className="h-4 w-4 text-muted-foreground" />
        <label className="text-sm font-medium">
          Target Positions <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
      </div>
      <div className="flex gap-2">
        <Input
          value={draft}
          placeholder='e.g. "Senior React Developer"'
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" size="icon" onClick={add} disabled={!draft.trim()}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {value.map((pos) => (
            <span
              key={pos}
              className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs"
            >
              {pos}
              <button
                type="button"
                onClick={() => remove(pos)}
                className="text-muted-foreground hover:text-destructive"
                aria-label={`Remove ${pos}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
