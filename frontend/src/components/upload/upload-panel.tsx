import { Sparkles, BarChart2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { PDFDropzone } from "./pdf-dropzone";
import { JobDescriptionInput } from "./job-description-input";
import { UserPromptInput } from "./user-prompt-input";
import { OutputLanguageSelector } from "./output-language-selector";
import { TargetPositionsInput } from "./target-positions-input";
import { AdditionalExperiencesInput } from "./additional-experiences-input";
import type { ExperienceEntry } from "@/lib/types";

interface UploadPanelProps {
  file: File | null;
  jobDescription: string;
  userPrompt: string;
  targetPositions: string[];
  additionalExperiences: ExperienceEntry[];
  outputLanguages: string[];
  onFileSelect: (file: File | null) => void;
  onJobDescriptionChange: (value: string) => void;
  onUserPromptChange: (value: string) => void;
  onTargetPositionsChange: (value: string[]) => void;
  onAdditionalExperiencesChange: (value: ExperienceEntry[]) => void;
  onOutputLanguagesChange: (value: string[]) => void;
  onAnalyze: () => void;
  error: string | null;
}

export function UploadPanel({
  file,
  jobDescription,
  userPrompt,
  targetPositions,
  additionalExperiences,
  outputLanguages,
  onFileSelect,
  onJobDescriptionChange,
  onUserPromptChange,
  onTargetPositionsChange,
  onAdditionalExperiencesChange,
  onOutputLanguagesChange,
  onAnalyze,
  error,
}: UploadPanelProps) {
  return (
    <div className="mx-auto max-w-2xl w-full">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Optimize Your CV</CardTitle>
          <CardDescription>
            Upload your CV and let AI analyze, score, and optimize it for you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <PDFDropzone file={file} onFileSelect={onFileSelect} />
          <JobDescriptionInput value={jobDescription} onChange={onJobDescriptionChange} />
          <UserPromptInput value={userPrompt} onChange={onUserPromptChange} />
          <OutputLanguageSelector
            value={outputLanguages}
            onChange={onOutputLanguagesChange}
          />
          <TargetPositionsInput
            value={targetPositions}
            onChange={onTargetPositionsChange}
          />
          <AdditionalExperiencesInput
            value={additionalExperiences}
            onChange={onAdditionalExperiencesChange}
            jobDescription={jobDescription}
            userPrompt={userPrompt}
            targetPositions={targetPositions}
          />
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <Button
            className="w-full"
            size="lg"
            onClick={onAnalyze}
            disabled={!file}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Analyze CV
          </Button>
        </CardContent>
      </Card>

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        {[
          { icon: BarChart2, label: "AI Analysis" },
          { icon: Sparkles, label: "ATS Optimization" },
          { icon: FileText, label: "Professional PDFs" },
        ].map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-1.5 rounded-full border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground"
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
