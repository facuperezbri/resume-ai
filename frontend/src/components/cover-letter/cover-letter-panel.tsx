import { useState } from "react";
import { Copy, Download, FileText, Loader2, Mail, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { generateCoverLetter, generateCoverLetterPdf } from "@/lib/api";
import type { CVSections } from "@/lib/types";

interface CoverLetterPanelProps {
  sections: CVSections;
  jobDescription?: string;
  language?: string;
  accentColor?: string;
}

export function CoverLetterPanel({
  sections,
  jobDescription,
  language,
  accentColor,
}: CoverLetterPanelProps) {
  const [text, setText] = useState<string>("");
  const [prompt, setPrompt] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  async function handleGenerate() {
    setIsGenerating(true);
    try {
      const result = await generateCoverLetter(sections, {
        jobDescription,
        userPrompt: prompt || undefined,
        language,
      });
      if (!result.success || !result.text) {
        throw new Error(result.error || "Cover letter generation failed");
      }
      setText(result.text);
      toast("Cover letter generated", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Generation failed", "error");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleCopy() {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard", "success");
    } catch {
      toast("Could not copy", "error");
    }
  }

  async function handleDownload() {
    if (!text.trim()) return;
    setIsDownloading(true);
    try {
      const blob = await generateCoverLetterPdf(
        text,
        sections.contact,
        accentColor,
        language,
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const name = sections.contact.full_name?.replace(/\s+/g, "_") || "cover_letter";
      a.download = `${name}_cover_letter.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Download failed", "error");
    } finally {
      setIsDownloading(false);
    }
  }

  const hasText = text.trim().length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          Cover Letter
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!jobDescription && (
          <p className="text-xs text-muted-foreground">
            No job description provided — a general-purpose cover letter will be generated. Add a job description in the upload step for a tailored letter.
          </p>
        )}

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Extra instructions (optional)
          </label>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Keep it under 200 words, emphasize leadership experience, warmer tone..."
            className="min-h-[70px]"
          />
        </div>

        <Button
          className="w-full"
          onClick={handleGenerate}
          disabled={isGenerating}
          variant={hasText ? "outline" : "default"}
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {hasText ? "Regenerating..." : "Generating..."}
            </>
          ) : hasText ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Regenerate
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Cover Letter
            </>
          )}
        </Button>

        {hasText && (
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Cover letter (editable)
              </label>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[320px] font-[inherit] leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={handleCopy}>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
              <Button onClick={handleDownload} disabled={isDownloading}>
                {isDownloading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Preparing...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {!hasText && !isGenerating && (
          <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
            <FileText className="h-8 w-8 opacity-40" />
            <p>Generate a cover letter tailored to your CV{jobDescription ? " and the job description" : ""}.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
