import { Languages } from "lucide-react";

interface OutputLanguageSelectorProps {
  value: string[];
  onChange: (languages: string[]) => void;
}

const AVAILABLE = [
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
];

export function OutputLanguageSelector({ value, onChange }: OutputLanguageSelectorProps) {
  function toggle(code: string, checked: boolean) {
    const set = new Set(value);
    if (checked) set.add(code);
    else set.delete(code);
    // Preserve the order defined in AVAILABLE so the first-selected checkbox
    // becomes the "primary" language on the backend.
    onChange(AVAILABLE.map((l) => l.code).filter((c) => set.has(c)));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Languages className="h-4 w-4 text-muted-foreground" />
        <label className="text-sm font-medium">
          Output Languages <span className="text-muted-foreground font-normal">(optional — defaults to CV's language)</span>
        </label>
      </div>
      <div className="flex flex-wrap gap-4">
        {AVAILABLE.map((lang) => {
          const checked = value.includes(lang.code);
          return (
            <label
              key={lang.code}
              className="flex items-center gap-2 cursor-pointer select-none text-sm"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => toggle(lang.code, e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
              />
              <span>{lang.label}</span>
            </label>
          );
        })}
      </div>
      {value.length > 1 && (
        <p className="text-xs text-muted-foreground">
          The CV will be optimized in <strong>{AVAILABLE.find((l) => l.code === value[0])?.label}</strong> and also translated to the other selected languages.
        </p>
      )}
    </div>
  );
}
