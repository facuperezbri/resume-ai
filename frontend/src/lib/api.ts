import type { AnalyzeResponse, ContactInfo, CVScore, CVSections, ExperienceEntry } from "./types";

const API_BASE = "/api";

export async function uploadAndAnalyze(
  file: File,
  jobDescription?: string,
  userPrompt?: string,
  targetPositions?: string[],
  additionalExperiences?: ExperienceEntry[],
  outputLanguages?: string[]
): Promise<AnalyzeResponse> {
  const formData = new FormData();
  formData.append("file", file);
  if (jobDescription) {
    formData.append("job_description", jobDescription);
  }
  if (userPrompt) {
    formData.append("user_prompt", userPrompt);
  }
  if (targetPositions && targetPositions.length > 0) {
    formData.append("target_positions", JSON.stringify(targetPositions));
  }
  if (additionalExperiences && additionalExperiences.length > 0) {
    formData.append("additional_experiences", JSON.stringify(additionalExperiences));
  }
  if (outputLanguages && outputLanguages.length > 0) {
    formData.append("output_languages", JSON.stringify(outputLanguages));
  }

  const res = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Network error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function generatePdf(
  sections: CVSections,
  template: string,
  accentColor?: string,
  language?: string
): Promise<Blob> {
  const res = await fetch(`${API_BASE}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sections,
      template,
      accent_color: accentColor,
      language: language || "en",
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Generation failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.blob();
}

export async function enhanceExperience(
  entry: ExperienceEntry,
  context?: {
    jobDescription?: string;
    userPrompt?: string;
    targetPositions?: string[];
    language?: string;
  }
): Promise<{ success: boolean; data: ExperienceEntry | null; error: string | null }> {
  const res = await fetch(`${API_BASE}/enhance-experience`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      entry,
      job_description: context?.jobDescription || null,
      user_prompt: context?.userPrompt || null,
      target_positions: context?.targetPositions?.length ? context.targetPositions : null,
      language: context?.language || null,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Enhance failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function generateCoverLetter(
  sections: CVSections,
  options?: {
    jobDescription?: string;
    userPrompt?: string;
    language?: string;
  }
): Promise<{ success: boolean; text: string | null; error: string | null }> {
  const res = await fetch(`${API_BASE}/cover-letter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sections,
      job_description: options?.jobDescription || null,
      user_prompt: options?.userPrompt || null,
      language: options?.language || null,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Cover letter generation failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function generateCoverLetterPdf(
  text: string,
  contact: ContactInfo,
  accentColor?: string,
  language?: string
): Promise<Blob> {
  const res = await fetch(`${API_BASE}/cover-letter/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      contact,
      accent_color: accentColor,
      language: language || "en",
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Cover letter PDF failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.blob();
}

export async function rescoreCV(
  sections: CVSections,
  jobDescription?: string,
  userPrompt?: string
): Promise<{ success: boolean; data: CVScore | null; error: string | null }> {
  const res = await fetch(`${API_BASE}/rescore`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sections,
      job_description: jobDescription || null,
      user_prompt: userPrompt || null,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Re-scoring failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}
