import { Textarea } from "@/components/ui/textarea";
import { Briefcase } from "lucide-react";

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function JobDescriptionInput({ value, onChange }: JobDescriptionInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Briefcase className="h-4 w-4 text-muted-foreground" />
        <label className="text-sm font-medium">
          Job Description <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
      </div>
      <Textarea
        placeholder="Paste the job description here for tailored keyword optimization..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[100px] resize-y"
      />
    </div>
  );
}
