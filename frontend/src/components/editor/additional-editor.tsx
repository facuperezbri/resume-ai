import { Textarea } from "@/components/ui/textarea";

interface AdditionalEditorProps {
  original: string | null;
  optimized: string | null;
  onChange: (value: string | null) => void;
}

export function AdditionalEditor({ original, optimized, onChange }: AdditionalEditorProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</p>
        <div className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground min-h-[100px]">
          {original || <span className="italic">No additional information</span>}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Optimized</p>
        <Textarea
          value={optimized || ""}
          onChange={(e) => onChange(e.target.value || null)}
          placeholder="Additional information (awards, publications, volunteer work, etc.)..."
          className="min-h-[100px] resize-y"
        />
      </div>
    </div>
  );
}
