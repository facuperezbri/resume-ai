import type { ReactElement } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TemplateInfo } from "@/lib/types";

interface TemplateCardProps {
  template: TemplateInfo;
  selected: boolean;
  onClick: () => void;
}

function ClassicPreview({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 60 80" className="w-full h-full" fill="none">
      {/* Header centered */}
      <rect x="10" y="6" width="40" height="5" rx="1" fill={accent} opacity="0.8" />
      <rect x="18" y="13" width="24" height="2" rx="0.5" fill="#94a3b8" />
      <rect x="14" y="17" width="32" height="1.5" rx="0.5" fill="#cbd5e1" />
      {/* Divider */}
      <rect x="4" y="21" width="52" height="0.5" fill="#e2e8f0" />
      {/* Sections full width */}
      <rect x="4" y="25" width="20" height="2" rx="0.5" fill={accent} opacity="0.6" />
      <rect x="4" y="29" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="32" width="48" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="35" width="50" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="40" width="20" height="2" rx="0.5" fill={accent} opacity="0.6" />
      <rect x="4" y="44" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="47" width="46" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="52" width="20" height="2" rx="0.5" fill={accent} opacity="0.6" />
      <rect x="4" y="56" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="59" width="44" height="1.5" rx="0.5" fill="#e2e8f0" />
    </svg>
  );
}

function ModernPreview({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 60 80" className="w-full h-full" fill="none">
      {/* Top accent bar */}
      <rect x="0" y="0" width="60" height="4" fill={accent} />
      {/* Name + contact */}
      <rect x="4" y="8" width="32" height="4" rx="1" fill="#1e293b" opacity="0.8" />
      <rect x="4" y="14" width="24" height="2" rx="0.5" fill="#94a3b8" />
      {/* Pill skills */}
      <rect x="4" y="20" width="12" height="3" rx="1.5" fill={accent} opacity="0.3" />
      <rect x="18" y="20" width="14" height="3" rx="1.5" fill={accent} opacity="0.3" />
      <rect x="34" y="20" width="10" height="3" rx="1.5" fill={accent} opacity="0.3" />
      {/* Divider */}
      <rect x="4" y="26" width="52" height="0.5" fill="#e2e8f0" />
      {/* Experience section */}
      <rect x="4" y="30" width="16" height="2" rx="0.5" fill={accent} opacity="0.7" />
      <rect x="4" y="34" width="28" height="2" rx="0.5" fill="#334155" opacity="0.7" />
      <rect x="4" y="38" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="41" width="48" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="44" width="50" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="50" width="28" height="2" rx="0.5" fill="#334155" opacity="0.7" />
      <rect x="4" y="54" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="57" width="44" height="1.5" rx="0.5" fill="#e2e8f0" />
    </svg>
  );
}

function MinimalPreview({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 60 80" className="w-full h-full" fill="none">
      {/* Name centered, thin */}
      <rect x="12" y="8" width="36" height="3" rx="0.5" fill="#1e293b" opacity="0.7" />
      <rect x="18" y="13" width="24" height="1.5" rx="0.5" fill="#94a3b8" />
      {/* Thin divider */}
      <rect x="20" y="17" width="20" height="0.5" fill={accent} opacity="0.5" />
      {/* Clean sections */}
      <rect x="4" y="22" width="14" height="1.5" rx="0.5" fill="#475569" opacity="0.7" />
      <rect x="4" y="26" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="29" width="48" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="35" width="14" height="1.5" rx="0.5" fill="#475569" opacity="0.7" />
      <rect x="4" y="39" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="42" width="46" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="45" width="50" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="51" width="14" height="1.5" rx="0.5" fill="#475569" opacity="0.7" />
      <rect x="4" y="55" width="52" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="58" width="44" height="1.5" rx="0.5" fill="#e2e8f0" />
    </svg>
  );
}

function CreativePreview({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 60 80" className="w-full h-full" fill="none">
      {/* Colored sidebar */}
      <rect x="0" y="0" width="20" height="80" fill={accent} opacity="0.15" />
      {/* Sidebar content */}
      <rect x="2" y="8" width="16" height="3" rx="1" fill={accent} opacity="0.6" />
      <rect x="2" y="14" width="16" height="1.5" rx="0.5" fill={accent} opacity="0.4" />
      <rect x="2" y="17" width="14" height="1.5" rx="0.5" fill={accent} opacity="0.3" />
      <rect x="2" y="23" width="16" height="1.5" rx="0.5" fill={accent} opacity="0.4" />
      <rect x="2" y="27" width="12" height="2" rx="1" fill={accent} opacity="0.3" />
      <rect x="2" y="31" width="14" height="2" rx="1" fill={accent} opacity="0.3" />
      {/* Main content */}
      <rect x="24" y="6" width="30" height="3" rx="0.5" fill="#1e293b" opacity="0.7" />
      <rect x="24" y="11" width="22" height="1.5" rx="0.5" fill="#94a3b8" />
      <rect x="24" y="17" width="14" height="2" rx="0.5" fill={accent} opacity="0.7" />
      <rect x="24" y="21" width="32" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="24" y="24" width="28" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="24" y="27" width="30" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="24" y="33" width="14" height="2" rx="0.5" fill={accent} opacity="0.7" />
      <rect x="24" y="37" width="32" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="24" y="40" width="26" height="1.5" rx="0.5" fill="#e2e8f0" />
    </svg>
  );
}

function ExecutivePreview({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 60 80" className="w-full h-full" fill="none">
      {/* Dark header */}
      <rect x="0" y="0" width="60" height="20" fill={accent} />
      <rect x="4" y="5" width="32" height="4" rx="0.5" fill="white" opacity="0.9" />
      <rect x="4" y="11" width="24" height="2" rx="0.5" fill="white" opacity="0.5" />
      <rect x="4" y="15" width="36" height="1.5" rx="0.5" fill="white" opacity="0.3" />
      {/* Two-column below */}
      <rect x="4" y="24" width="24" height="2" rx="0.5" fill={accent} opacity="0.6" />
      <rect x="4" y="28" width="24" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="31" width="22" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="34" width="24" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="39" width="24" height="2" rx="0.5" fill={accent} opacity="0.6" />
      <rect x="4" y="43" width="24" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="4" y="46" width="20" height="1.5" rx="0.5" fill="#e2e8f0" />
      {/* Right column */}
      <rect x="32" y="24" width="24" height="2" rx="0.5" fill={accent} opacity="0.6" />
      <rect x="32" y="28" width="24" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="32" y="31" width="20" height="1.5" rx="0.5" fill="#e2e8f0" />
      <rect x="32" y="39" width="24" height="2" rx="0.5" fill={accent} opacity="0.6" />
      <rect x="32" y="43" width="24" height="1.5" rx="0.5" fill="#e2e8f0" />
    </svg>
  );
}

const TEMPLATE_PREVIEWS: Record<string, (props: { accent: string }) => ReactElement> = {
  classic: ClassicPreview,
  modern: ModernPreview,
  minimal: MinimalPreview,
  creative: CreativePreview,
  executive: ExecutivePreview,
};

const DEFAULT_ACCENTS: Record<string, string> = {
  classic: "#1a365d",
  modern: "#2563eb",
  minimal: "#374151",
  creative: "#7c3aed",
  executive: "#0f172a",
};

export function TemplateCard({ template, selected, onClick }: TemplateCardProps) {
  const PreviewComponent = TEMPLATE_PREVIEWS[template.id] || ModernPreview;
  const accent = DEFAULT_ACCENTS[template.id] || "#2563eb";

  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`Select ${template.name} template`}
      className={cn(
        "group relative flex flex-col rounded-xl border-2 overflow-hidden transition-all text-left",
        selected
          ? "border-primary ring-2 ring-primary/20"
          : "border-border hover:border-primary/50"
      )}
    >
      {/* Preview area */}
      <div className="aspect-[3/4] w-full bg-white dark:bg-slate-900 p-2 flex items-stretch">
        <PreviewComponent accent={accent} />
      </div>

      {/* Info */}
      <div className="p-3 space-y-1">
        <p className="text-sm font-medium">{template.name}</p>
        <p className="text-xs text-muted-foreground line-clamp-2">{template.description}</p>
      </div>

      {/* Selected indicator */}
      {selected && (
        <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-3 w-3" />
        </div>
      )}
    </button>
  );
}
