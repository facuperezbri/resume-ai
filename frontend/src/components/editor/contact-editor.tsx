import { Input } from "@/components/ui/input";
import type { ContactInfo } from "@/lib/types";

interface ContactEditorProps {
  original: ContactInfo;
  optimized: ContactInfo;
  onChange: (contact: ContactInfo) => void;
}

export function ContactEditor({ original, optimized, onChange }: ContactEditorProps) {
  function update(field: keyof ContactInfo, value: string) {
    onChange({ ...optimized, [field]: value || null });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</p>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{original.full_name}</p>
          {original.email && <p>{original.email}</p>}
          {original.phone && <p>{original.phone}</p>}
          {original.location && <p>{original.location}</p>}
          {original.linkedin && <p>{original.linkedin}</p>}
          {original.website && <p>{original.website}</p>}
          {original.github && <p>{original.github}</p>}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Optimized</p>
        <div className="space-y-2">
          <Input value={optimized.full_name} onChange={(e) => update("full_name", e.target.value)} placeholder="Full Name" />
          <Input value={optimized.email || ""} onChange={(e) => update("email", e.target.value)} placeholder="Email" />
          <Input value={optimized.phone || ""} onChange={(e) => update("phone", e.target.value)} placeholder="Phone" />
          <Input value={optimized.location || ""} onChange={(e) => update("location", e.target.value)} placeholder="Location" />
          <Input value={optimized.linkedin || ""} onChange={(e) => update("linkedin", e.target.value)} placeholder="LinkedIn" />
          <Input value={optimized.website || ""} onChange={(e) => update("website", e.target.value)} placeholder="Website" />
          <Input value={optimized.github || ""} onChange={(e) => update("github", e.target.value)} placeholder="GitHub" />
        </div>
      </div>
    </div>
  );
}
