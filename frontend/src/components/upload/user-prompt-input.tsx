import { Textarea } from "@/components/ui/textarea";
import { MessageSquare } from "lucide-react";

interface UserPromptInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function UserPromptInput({ value, onChange }: UserPromptInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-muted-foreground" />
        <label className="text-sm font-medium">
          Additional Instructions <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
      </div>
      <Textarea
        placeholder='e.g. "Emphasize leadership experience", "Use a more formal tone", "Target US market"...'
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[80px] resize-y"
      />
    </div>
  );
}
