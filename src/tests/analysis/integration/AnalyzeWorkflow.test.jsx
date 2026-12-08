import {describe, it, expect, beforeEach, vi} from "vitest";
import {render, screen, waitFor,} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Analyze from "../../../pages/Analyze";
import {analyzeWithGemini, resetGeminiMock} from "../mocks/geminiMock";

const { mockAddAnalysis } = vi.hoisted(() => ({
  mockAddAnalysis: vi.fn(),
}));

vi.mock("../../../utils/gemini", async () => {
  const mocks = await import("../mocks/geminiMock");
  return {analyzeWithGemini: mocks.analyzeWithGemini};
});

vi.mock("../../../context/AuthContext", () => ({
  useAuth: () => ({
    addAnalysis: mockAddAnalysis,
  }),
}));

describe("Analyze Workflow Integration Tests", () => {

  beforeEach(() => {
    resetGeminiMock();

    mockAddAnalysis.mockReset();
    mockAddAnalysis.mockReturnValue(true);

    window.scrollTo = vi.fn();
  });

  it("submits job description and displays analysis result", async () => {
    const user = userEvent.setup();
    render(<Analyze />);

    const textarea = screen.getByLabelText(/paste job description/i);

    await user.type(
      textarea,
      "Example Technologies is hiring a software intern."
    );

    await user.click(screen.getByRole("button", {name: /analyze opportunity/i}));

    await waitFor(() => {
      expect(analyzeWithGemini).toHaveBeenCalledWith({
        text: "Example Technologies is hiring a software intern.",
        imageBase64: null,
        imageMimeType: null,
      });
    });

    expect(await screen.findByText("ANALYSIS RESULT")).toBeInTheDocument();
    expect(screen.getByText("Example Technologies")).toBeInTheDocument();
    expect(document.querySelector(".risk-score-number")).toHaveTextContent("25/100");

    expect(mockAddAnalysis).toHaveBeenCalledWith(
      expect.objectContaining({
        riskScore: 25,
        riskLevel: "LOW RISK",
      })
    );
  });

  it("displays error when Gemini API fails", async () => {
    const user = userEvent.setup();

    analyzeWithGemini.mockRejectedValueOnce(new Error("Gemini service failed"));

    render(<Analyze />);

    await user.type(
      screen.getByLabelText(/paste job description/i),
      "A job opportunity description."
    );

    await user.click(
      screen.getByRole("button", {
        name: /analyze opportunity/i,
      })
    );

    expect(await screen.findByText(/Gemini service failed/i)).toBeInTheDocument();
    expect(mockAddAnalysis).not.toHaveBeenCalled();
  });

  
  it("displays analysis and saving error when saving fails", async () => {
    mockAddAnalysis.mockReturnValue(false);

    const user = userEvent.setup();
    render(<Analyze />);

    await user.type(
      screen.getByRole("textbox"),
      "This internship requires a registration fee."
    );

    await user.click(screen.getByRole("button", { name: /analyze/i }));

    expect(await screen.findByText("ANALYSIS RESULT")).toBeInTheDocument();
    expect(mockAddAnalysis).toHaveBeenCalled();
    expect(await screen.findByRole("alert")).toHaveTextContent("Your analysis is complete, but it was not saved. Please log in and try again.");
  });


  it("returns to the form when Analyze Another is clicked", async () => {
    const user = userEvent.setup();

    render(<Analyze />);

    await user.type(
      screen.getByLabelText(/paste job description/i),
      "A job opportunity description."
    );

    await user.click(screen.getByRole("button", {name: /analyze opportunity/i}));
    expect(await screen.findByText("ANALYSIS RESULT")).toBeInTheDocument();
    await user.click(screen.getByRole("button", {name: /analyze another/i}));
    expect(screen.getByRole("button", {name: /analyze opportunity/i})).toBeInTheDocument();
  });

});
