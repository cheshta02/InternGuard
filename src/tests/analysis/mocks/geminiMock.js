import { vi } from "vitest";

export const mockGeminiResponse = {
  summary: "The opportunity contains a payment warning.",
  company_name: "Example Technologies",
  job_title: "Software Developer Intern",
  risk_signals: [
    {
      title: "Registration fee requested",
      description: "The applicant is asked to pay a registration fee.",
      severity: "HIGH",
      evidence: "The job post asks for payment before selection.",
    },
  ],
  positive_signals: ["The role includes a description of responsibilities."],
  recommendation: "Verify the company before making any payment.",
  suggestions: ["Check the company's official website.",],

};

export const analyzeWithGemini = vi.fn();

export function resetGeminiMock() {
  analyzeWithGemini.mockReset();
  analyzeWithGemini.mockResolvedValue(mockGeminiResponse);

}
