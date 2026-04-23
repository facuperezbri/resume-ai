import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface LanguagesEditorProps {
  original: string[];
  optimized: string[];
  onChange: (languages: string[]) => void;
}

export function LanguagesEditor({ original, optimized, onChange }: LanguagesEditorProps) {
  const [inputValue, setInputValue] = useState("");

  function addLanguage() {
    const lang = inputValue.trim();
    if (lang && !optimized.includes(lang)) {
      onChange([...optimized, lang]);
      setInputValue("");
    }
  }

  function removeLanguage(index: number) {
    onChange(optimized.filter((_, i) => i !== index));
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      addLanguage();
    }
    if (e.key === "Backspace" && !inputValue && optimized.length > 0) {
      removeLanguage(optimized.length - 1);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</p>
        <div className="flex flex-wrap gap-1.5">
          {original.map((lang) => (
            <Badge key={lang} variant="secondary">{lang}</Badge>
          ))}
          {original.length === 0 && <span className="text-sm text-muted-foreground italic">None</span>}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Optimized</p>
        <div className="flex flex-wrap gap-1.5">
          {optimized.map((lang, i) => (
            <Badge key={lang} variant="default" className="gap-1 pr-1">
              {lang}
              <button
                onClick={() => removeLanguage(i)}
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
          placeholder="Type a language and press Enter..."
          className="mt-2"
        />
      </div>
    </div>
  );
}
