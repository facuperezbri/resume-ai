import { useState, useCallback } from "react";
import type { CVAnalysis, CVSections, ExperienceEntry, Step } from "@/lib/types";
import { uploadAndAnalyze, generatePdf, rescoreCV } from "@/lib/api";

interface CVAnalysisState {
  step: Step;
  file: File | null;
  jobDescription: string;
  userPrompt: string;
  targetPositions: string[];
  additionalExperiences: ExperienceEntry[];
  outputLanguages: string[];
  analysis: CVAnalysis | null;
  editedByLanguage: Record<string, CVSections>;
  activeLanguage: string;
  selectedTemplate: string;
  accentColor: string;
  generatedPdfUrl: string | null;
  error: string | null;
  isRescoring: boolean;
  rescoreSuccess: boolean;
}

const initialState: CVAnalysisState = {
  step: "upload",
  file: null,
  jobDescription: "",
  userPrompt: "",
  targetPositions: [],
  additionalExperiences: [],
  outputLanguages: [],
  analysis: null,
  editedByLanguage: {},
  activeLanguage: "",
  selectedTemplate: "modern",
  accentColor: "#2563eb",
  generatedPdfUrl: null,
  error: null,
  isRescoring: false,
  rescoreSuccess: false,
};

export function useCVAnalysis() {
  const [state, setState] = useState<CVAnalysisState>(initialState);

  const setJobDescription = useCallback((desc: string) => {
    setState((s) => ({ ...s, jobDescription: desc }));
  }, []);

  const setUserPrompt = useCallback((prompt: string) => {
    setState((s) => ({ ...s, userPrompt: prompt }));
  }, []);

  const setTargetPositions = useCallback((positions: string[]) => {
    setState((s) => ({ ...s, targetPositions: positions }));
  }, []);

  const setAdditionalExperiences = useCallback((entries: ExperienceEntry[]) => {
    setState((s) => ({ ...s, additionalExperiences: entries }));
  }, []);

  const setOutputLanguages = useCallback((languages: string[]) => {
    setState((s) => ({ ...s, outputLanguages: languages }));
  }, []);

  const setFile = useCallback((file: File | null) => {
    setState((s) => ({ ...s, file, error: null }));
  }, []);

  const setActiveLanguage = useCallback((lang: string) => {
    setState((s) => (s.editedByLanguage[lang] ? { ...s, activeLanguage: lang } : s));
  }, []);

  const analyze = useCallback(async () => {
    setState((s) => ({ ...s, step: "analyzing", error: null }));

    try {
      const result = await uploadAndAnalyze(
        state.file!,
        state.jobDescription || undefined,
        state.userPrompt || undefined,
        state.targetPositions.length > 0 ? state.targetPositions : undefined,
        state.additionalExperiences.length > 0 ? state.additionalExperiences : undefined,
        state.outputLanguages.length > 0 ? state.outputLanguages : undefined,
      );

      if (!result.success || !result.data) {
        throw new Error(result.error || "Analysis failed");
      }

      const data = result.data;
      const editedByLanguage: Record<string, CVSections> = {
        [data.language]: structuredClone(data.optimized),
      };
      for (const [lang, sections] of Object.entries(data.optimized_translations ?? {})) {
        editedByLanguage[lang] = structuredClone(sections);
      }

      setState((s) => ({
        ...s,
        step: "editing",
        analysis: data,
        editedByLanguage,
        activeLanguage: data.language,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        step: "upload",
        error: err instanceof Error ? err.message : "Analysis failed",
      }));
    }
  }, [
    state.file,
    state.jobDescription,
    state.userPrompt,
    state.targetPositions,
    state.additionalExperiences,
    state.outputLanguages,
  ]);

  const updateSections = useCallback((sections: CVSections) => {
    setState((s) => {
      if (!s.activeLanguage) return s;
      return {
        ...s,
        editedByLanguage: { ...s.editedByLanguage, [s.activeLanguage]: sections },
        rescoreSuccess: false,
      };
    });
  }, []);

  const setSelectedTemplate = useCallback((template: string) => {
    setState((s) => ({ ...s, selectedTemplate: template }));
  }, []);

  const setAccentColor = useCallback((color: string) => {
    setState((s) => ({ ...s, accentColor: color }));
  }, []);

  const generate = useCallback(async () => {
    const activeSections = state.editedByLanguage[state.activeLanguage];
    if (!activeSections) return;

    setState((s) => ({ ...s, step: "generating", error: null }));

    try {
      const blob = await generatePdf(
        activeSections,
        state.selectedTemplate,
        state.accentColor || undefined,
        state.activeLanguage,
      );

      const url = URL.createObjectURL(blob);

      setState((s) => ({
        ...s,
        step: "complete",
        generatedPdfUrl: url,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        step: "editing",
        error: err instanceof Error ? err.message : "Generation failed",
      }));
    }
  }, [
    state.editedByLanguage,
    state.activeLanguage,
    state.selectedTemplate,
    state.accentColor,
  ]);

  const rescore = useCallback(async () => {
    const activeSections = state.editedByLanguage[state.activeLanguage];
    if (!activeSections || !state.analysis) return;

    setState((s) => ({ ...s, isRescoring: true, rescoreSuccess: false, error: null }));

    try {
      const result = await rescoreCV(
        activeSections,
        state.jobDescription || undefined,
        state.userPrompt || undefined,
      );

      if (!result.success || !result.data) {
        throw new Error(result.error || "Re-scoring failed");
      }

      setState((s) => ({
        ...s,
        isRescoring: false,
        rescoreSuccess: true,
        analysis: s.analysis ? { ...s.analysis, score: result.data! } : s.analysis,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        isRescoring: false,
        error: err instanceof Error ? err.message : "Re-scoring failed",
      }));
    }
  }, [
    state.editedByLanguage,
    state.activeLanguage,
    state.analysis,
    state.jobDescription,
    state.userPrompt,
  ]);

  const reset = useCallback(() => {
    if (state.generatedPdfUrl) {
      URL.revokeObjectURL(state.generatedPdfUrl);
    }
    setState(initialState);
  }, [state.generatedPdfUrl]);

  const editedSections = state.editedByLanguage[state.activeLanguage] ?? null;
  const availableLanguages = Object.keys(state.editedByLanguage);

  return {
    ...state,
    editedSections,
    availableLanguages,
    setFile,
    setJobDescription,
    setUserPrompt,
    setTargetPositions,
    setAdditionalExperiences,
    setOutputLanguages,
    setActiveLanguage,
    analyze,
    updateSections,
    setSelectedTemplate,
    setAccentColor,
    generate,
    rescore,
    reset,
  };
}
