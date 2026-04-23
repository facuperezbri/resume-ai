import { Palette } from "lucide-react";
import { TemplateCard } from "./template-card";
import type { TemplateInfo } from "@/lib/types";

const TEMPLATES: TemplateInfo[] = [
  { id: "classic", name: "Classic", description: "Single-column, serif, minimal decoration. Best for law, finance, academia.", preview_url: null },
  { id: "modern", name: "Modern", description: "Sans-serif, accent bar, skill pills. Best for tech, startups.", preview_url: null },
  { id: "minimal", name: "Minimal", description: "Ultra-clean, max whitespace, no borders. Best for senior professionals.", preview_url: null },
  { id: "creative", name: "Creative", description: "Two-column, colored sidebar, badges. Best for marketing, design.", preview_url: null },
  { id: "executive", name: "Executive", description: "Dark header bar, formal, conservative. Best for C-suite, directors.", preview_url: null },
];

const ACCENT_COLORS = [
  "#2563eb", "#7c3aed", "#0891b2", "#059669", "#d97706",
  "#dc2626", "#1a365d", "#0f172a", "#4f46e5", "#be185d",
];

interface TemplatePickerProps {
  selectedTemplate: string;
  onSelectTemplate: (id: string) => void;
  accentColor: string;
  onAccentColorChange: (color: string) => void;
}

export function TemplatePicker({
  selectedTemplate,
  onSelectTemplate,
  accentColor,
  onAccentColorChange,
}: TemplatePickerProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium mb-3">Choose Template</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3" role="radiogroup" aria-label="Template">
          {TEMPLATES.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              selected={selectedTemplate === t.id}
              onClick={() => onSelectTemplate(t.id)}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Palette className="h-4 w-4" />
          Accent Color
        </h3>
        <div className="flex items-center gap-2 flex-wrap" role="radiogroup" aria-label="Accent color">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              aria-label={`Accent color ${color}`}
              aria-pressed={accentColor === color}
              className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
              style={{
                backgroundColor: color,
                borderColor: accentColor === color ? "var(--color-foreground)" : "transparent",
              }}
              onClick={() => onAccentColorChange(color)}
            />
          ))}
          <label className="flex items-center gap-2 text-xs text-muted-foreground ml-2">
            <input
              type="color"
              value={accentColor || "#2563eb"}
              onChange={(e) => onAccentColorChange(e.target.value)}
              className="h-7 w-7 rounded cursor-pointer border-0 p-0"
              aria-label="Custom accent color"
            />
            Custom
          </label>
        </div>
      </div>
    </div>
  );
}
