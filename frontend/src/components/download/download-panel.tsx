import { Download, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TemplatePicker } from "@/components/templates/template-picker";
import type { ContactInfo } from "@/lib/types";

interface DownloadPanelProps {
  selectedTemplate: string;
  onSelectTemplate: (id: string) => void;
  accentColor: string;
  onAccentColorChange: (color: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  generatedPdfUrl: string | null;
  error: string | null;
  contact?: ContactInfo | null;
}

export function DownloadPanel({
  selectedTemplate,
  onSelectTemplate,
  accentColor,
  onAccentColorChange,
  onGenerate,
  isGenerating,
  generatedPdfUrl,
  error,
  contact,
}: DownloadPanelProps) {
  function handleDownload() {
    if (!generatedPdfUrl) return;
    const a = document.createElement("a");
    a.href = generatedPdfUrl;
    const name = contact?.full_name?.replace(/\s+/g, "_") || "resume";
    a.download = `${name}_resume.pdf`;
    a.click();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generate PDF</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <TemplatePicker
            selectedTemplate={selectedTemplate}
            onSelectTemplate={onSelectTemplate}
            accentColor={accentColor}
            onAccentColorChange={onAccentColorChange}
          />

          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <Button
            className="w-full"
            size="lg"
            onClick={onGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating PDF...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate PDF
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {generatedPdfUrl && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border overflow-hidden bg-white" style={{ height: 500 }}>
              <iframe
                src={generatedPdfUrl}
                className="w-full h-full"
                title="PDF Preview"
              />
            </div>
            <Button className="w-full" size="lg" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
