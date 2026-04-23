import { Moon, Sun, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Step } from "@/lib/types";

interface HeaderProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  step: Step;
  onReset: () => void;
}

export function Header({ theme, onToggleTheme, step, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm"
      style={{ borderBottom: "1px solid var(--color-border)" }}
    >
      <div className="mx-auto max-w-7xl flex items-center justify-between px-6 h-14">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-semibold text-lg tracking-tight">ResumeAI</span>
        </div>
        <div className="flex items-center gap-2">
          {step !== "upload" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (window.confirm("Discard all changes and start over?")) onReset();
              }}
            >
              <RotateCcw className="h-4 w-4 mr-1.5" />
              Start Over
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={onToggleTheme}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
