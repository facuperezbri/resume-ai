import { useEffect } from "react";
import { useTheme } from "@/hooks/use-theme";
import { useCVAnalysis } from "@/hooks/use-cv-analysis";
import { Header } from "@/components/layout/header";
import { Stepper } from "@/components/layout/stepper";
import { UploadPanel } from "@/components/upload/upload-panel";
import { LoadingSkeleton } from "@/components/analysis/loading-skeleton";
import { ScoreDashboard } from "@/components/analysis/score-dashboard";
import { CVEditor } from "@/components/editor/cv-editor";
import { CoverLetterPanel } from "@/components/cover-letter/cover-letter-panel";
import { DownloadPanel } from "@/components/download/download-panel";
import { ToastProvider, useToast } from "@/components/ui/toast";

function AppInner() {
  const { theme, toggleTheme } = useTheme();
  const cv = useCVAnalysis();
  const { toast } = useToast();

  useEffect(() => {
    if (cv.generatedPdfUrl) {
      toast("PDF generated successfully!", "success");
    }
  }, [cv.generatedPdfUrl]);

  useEffect(() => {
    if (cv.rescoreSuccess) {
      toast("Scores updated", "success");
    }
  }, [cv.rescoreSuccess]);

  const showEditor =
    cv.step === "editing" || cv.step === "generating" || cv.step === "complete";
  const { analysis, editedSections } = cv;

  return (
    <div className="min-h-screen bg-background">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        step={cv.step}
        onReset={cv.reset}
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-12">
        <Stepper currentStep={cv.step} />

        {cv.step === "upload" && (
          <div key="upload" className="animate-fade-in">
            <UploadPanel
              file={cv.file}
              jobDescription={cv.jobDescription}
              userPrompt={cv.userPrompt}
              targetPositions={cv.targetPositions}
              additionalExperiences={cv.additionalExperiences}
              outputLanguages={cv.outputLanguages}
              onFileSelect={cv.setFile}
              onJobDescriptionChange={cv.setJobDescription}
              onUserPromptChange={cv.setUserPrompt}
              onTargetPositionsChange={cv.setTargetPositions}
              onAdditionalExperiencesChange={cv.setAdditionalExperiences}
              onOutputLanguagesChange={cv.setOutputLanguages}
              onAnalyze={cv.analyze}
              error={cv.error}
            />
          </div>
        )}

        {cv.step === "analyzing" && (
          <div key="analyzing" className="animate-fade-in">
            <LoadingSkeleton />
          </div>
        )}

        {showEditor && analysis && editedSections && (
          <div key="editor" className="animate-fade-in grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <CVEditor
                analysis={analysis}
                editedSections={editedSections}
                onUpdateSections={cv.updateSections}
                availableLanguages={cv.availableLanguages}
                activeLanguage={cv.activeLanguage}
                onLanguageChange={cv.setActiveLanguage}
                jobDescription={cv.jobDescription}
                userPrompt={cv.userPrompt}
                targetPositions={cv.targetPositions}
              />
              <DownloadPanel
                selectedTemplate={cv.selectedTemplate}
                onSelectTemplate={cv.setSelectedTemplate}
                accentColor={cv.accentColor}
                onAccentColorChange={cv.setAccentColor}
                onGenerate={cv.generate}
                isGenerating={cv.step === "generating"}
                generatedPdfUrl={cv.generatedPdfUrl}
                error={cv.error}
                contact={cv.editedSections?.contact}
              />
              {editedSections && (
                <CoverLetterPanel
                  sections={editedSections}
                  jobDescription={cv.jobDescription || undefined}
                  language={cv.activeLanguage || undefined}
                  accentColor={cv.accentColor}
                />
              )}
            </div>
            <div className="lg:col-span-2">
              <div className="sticky top-20">
                <ScoreDashboard
                  score={analysis.score}
                  onRescore={cv.rescore}
                  isRescoring={cv.isRescoring}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  );
}

export default App;
