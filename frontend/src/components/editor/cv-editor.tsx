import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SummaryEditor } from "./summary-editor";
import { SkillsEditor } from "./skills-editor";
import { ExperienceEditor } from "./experience-editor";
import { EducationEditor } from "./education-editor";
import { ContactEditor } from "./contact-editor";
import { CertificationsEditor } from "./certifications-editor";
import { LanguagesEditor } from "./languages-editor";
import { AdditionalEditor } from "./additional-editor";
import type { CVAnalysis, CVSections } from "@/lib/types";

const LANGUAGE_LABELS: Record<string, string> = {
  es: "Español",
  en: "English",
  pt: "Português",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
};

function formatLanguage(code: string): string {
  return LANGUAGE_LABELS[code] ?? code.toUpperCase();
}

interface CVEditorProps {
  analysis: CVAnalysis;
  editedSections: CVSections;
  onUpdateSections: (sections: CVSections) => void;
  availableLanguages?: string[];
  activeLanguage?: string;
  onLanguageChange?: (lang: string) => void;
  jobDescription?: string;
  userPrompt?: string;
  targetPositions?: string[];
}

export function CVEditor({
  analysis,
  editedSections,
  onUpdateSections,
  availableLanguages,
  activeLanguage,
  onLanguageChange,
  jobDescription,
  userPrompt,
  targetPositions,
}: CVEditorProps) {
  const showLanguageSwitcher =
    !!availableLanguages && availableLanguages.length > 1 && !!activeLanguage && !!onLanguageChange;

  const hasCertifications =
    editedSections.certifications.length > 0 || analysis.original.certifications.length > 0;
  const hasLanguages =
    editedSections.languages.length > 0 || analysis.original.languages.length > 0;
  const hasAdditional =
    !!editedSections.additional || !!analysis.original.additional;

  return (
    <div className="space-y-3">
      {showLanguageSwitcher && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Language
          </span>
          <div className="inline-flex rounded-md border p-0.5 bg-muted/30">
            {availableLanguages!.map((lang) => {
              const isActive = lang === activeLanguage;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange!(lang)}
                  className={
                    "px-3 py-1 text-xs rounded-sm transition-colors " +
                    (isActive
                      ? "bg-background shadow-sm font-medium"
                      : "text-muted-foreground hover:text-foreground")
                  }
                >
                  {formatLanguage(lang)}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <Tabs defaultValue="summary" className="w-full">
      <TabsList className="w-full justify-start overflow-x-auto flex-wrap h-auto gap-1 p-1">
        <TabsTrigger value="summary">Summary</TabsTrigger>
        <TabsTrigger value="experience">Experience</TabsTrigger>
        <TabsTrigger value="skills">Skills</TabsTrigger>
        <TabsTrigger value="education">Education</TabsTrigger>
        <TabsTrigger value="contact">Contact</TabsTrigger>
        {hasCertifications && <TabsTrigger value="certifications">Certifications</TabsTrigger>}
        {hasLanguages && <TabsTrigger value="languages">Languages</TabsTrigger>}
        {hasAdditional && <TabsTrigger value="additional">Additional</TabsTrigger>}
      </TabsList>

      <TabsContent value="summary">
        <SummaryEditor
          original={analysis.original.summary}
          optimized={editedSections.summary}
          onChange={(summary) => onUpdateSections({ ...editedSections, summary })}
        />
      </TabsContent>

      <TabsContent value="experience">
        <ExperienceEditor
          original={analysis.original.experience}
          optimized={editedSections.experience}
          onChange={(experience) => onUpdateSections({ ...editedSections, experience })}
          enhanceContext={{
            jobDescription,
            userPrompt,
            targetPositions,
            language: activeLanguage,
          }}
        />
      </TabsContent>

      <TabsContent value="skills">
        <SkillsEditor
          original={analysis.original.skills}
          optimized={editedSections.skills}
          onChange={(skills) => onUpdateSections({ ...editedSections, skills })}
        />
      </TabsContent>

      <TabsContent value="education">
        <EducationEditor
          original={analysis.original.education}
          optimized={editedSections.education}
          onChange={(education) => onUpdateSections({ ...editedSections, education })}
        />
      </TabsContent>

      <TabsContent value="contact">
        <ContactEditor
          original={analysis.original.contact}
          optimized={editedSections.contact}
          onChange={(contact) => onUpdateSections({ ...editedSections, contact })}
        />
      </TabsContent>

      {hasCertifications && (
        <TabsContent value="certifications">
          <CertificationsEditor
            original={analysis.original.certifications}
            optimized={editedSections.certifications}
            onChange={(certifications) => onUpdateSections({ ...editedSections, certifications })}
          />
        </TabsContent>
      )}

      {hasLanguages && (
        <TabsContent value="languages">
          <LanguagesEditor
            original={analysis.original.languages}
            optimized={editedSections.languages}
            onChange={(languages) => onUpdateSections({ ...editedSections, languages })}
          />
        </TabsContent>
      )}

      {hasAdditional && (
        <TabsContent value="additional">
          <AdditionalEditor
            original={analysis.original.additional}
            optimized={editedSections.additional}
            onChange={(additional) => onUpdateSections({ ...editedSections, additional })}
          />
        </TabsContent>
      )}
      </Tabs>
    </div>
  );
}
