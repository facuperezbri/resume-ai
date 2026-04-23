import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface SkillsEditorProps {
  original: string[];
  optimized: string[];
  onChange: (skills: string[]) => void;
}

export function SkillsEditor({ original, optimized, onChange }: SkillsEditorProps) {
  const [inputValue, setInputValue] = useState("");

  function addSkill() {
    const skill = inputValue.trim();
    if (skill && !optimized.includes(skill)) {
      onChange([...optimized, skill]);
      setInputValue("");
    }
  }

  function removeSkill(index: number) {
    onChange(optimized.filter((_, i) => i !== index));
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
    if (e.key === "Backspace" && !inputValue && optimized.length > 0) {
      removeSkill(optimized.length - 1);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</p>
        <div className="flex flex-wrap gap-1.5">
          {original.map((skill) => (
            <Badge key={skill} variant="secondary">{skill}</Badge>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Optimized</p>
        <div className="flex flex-wrap gap-1.5">
          {optimized.map((skill, i) => (
            <Badge key={skill} variant="default" className="gap-1 pr-1">
              {skill}
              <button
                onClick={() => removeSkill(i)}
                className="ml-0.5 rounded-full hover:bg-primary-foreground/20 p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a skill and press Enter..."
          className="mt-2"
        />
      </div>
    </div>
  );
}
