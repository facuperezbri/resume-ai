import { useState, useRef, type DragEvent } from "react";
import { FileUp, File, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

interface PDFDropzoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

export function PDFDropzone({ file, onFileSelect }: PDFDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrag(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  function handleDragIn(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragOut(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setDropError(null);

    const files = e.dataTransfer.files;
    if (files.length === 0) return;
    const f = files[0];
    if (f.type !== "application/pdf") {
      setDropError("Only PDF files are accepted.");
      return;
    }
    if (f.size > MAX_SIZE) {
      setDropError("File exceeds the 10MB limit.");
      return;
    }
    onFileSelect(f);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setDropError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const f = files[0];
    if (f.type !== "application/pdf") {
      setDropError("Only PDF files are accepted.");
      return;
    }
    if (f.size > MAX_SIZE) {
      setDropError("File exceeds the 10MB limit.");
      return;
    }
    onFileSelect(f);
  }

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-lg border bg-muted/50 p-4">
        <File className="h-8 w-8 text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={() => onFileSelect(null)} className="shrink-0">
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 transition-colors cursor-pointer",
          isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50"
        )}
        onDragEnter={handleDragIn}
        onDragOver={handleDrag}
        onDragLeave={handleDragOut}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <FileUp className={cn("h-10 w-10", isDragging ? "text-primary" : "text-muted-foreground")} />
        <div className="text-center">
          <p className="text-sm font-medium">
            {isDragging ? "Drop your CV here" : "Drag & drop your CV"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">or click to browse (PDF, max 10MB)</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>
      {dropError && (
        <p className="text-xs text-destructive">{dropError}</p>
      )}
    </div>
  );
}
