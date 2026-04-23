import { Lightbulb } from "lucide-react";

export function SuggestionsList({ suggestions }: { suggestions: string[] }) {
  if (suggestions.length === 0) return null;

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium flex items-center gap-2">
        <Lightbulb className="h-4 w-4 text-amber-500" />
        Top Suggestions
      </h4>
      <ul className="space-y-2">
        {suggestions.map((suggestion, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
              {i + 1}
            </span>
            <span className="text-muted-foreground">{suggestion}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
