import {describe, it, expect, vi, afterEach} from "vitest";
import {render, screen, cleanup} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AnalyzeForm from "../../../components/analyze/AnalyzeForm";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("AnalyzeForm UI Tests", () => {

  it("renders the text input and submit button", () => {
    render(<AnalyzeForm onAnalyze={vi.fn()} loading={false} />);

    expect(screen.getByLabelText(/paste job description/i)).toBeInTheDocument();
    expect(screen.getByRole("button", {name: /analyze opportunity/i})).toBeEnabled();
  });

  it("shows validation error when inputs are empty", async () => {
    const user = userEvent.setup();
    const onAnalyze = vi.fn();

    render(<AnalyzeForm onAnalyze={onAnalyze} loading={false} />);

    await user.click(screen.getByRole("button", {name: /analyze opportunity/i,}));
    expect(screen.getByText(/please paste the job description, or upload a screenshot/i)).toBeInTheDocument();
    expect(onAnalyze).not.toHaveBeenCalled();
  });

  it("submits trimmed job description", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onAnalyze = vi.fn().mockResolvedValue(undefined);

    render(<AnalyzeForm onAnalyze={onAnalyze} loading={false} />);

    await user.type(screen.getByLabelText(/paste job description/i), "   Software Internship   ");
    await user.click(screen.getByRole("button", {name: /analyze opportunity/i}));

    expect(onAnalyze).toHaveBeenCalledWith({
      description: "Software Internship",
      image: null,
    });
  });

  it("disables submit button while loading", () => {
    render(<AnalyzeForm onAnalyze={vi.fn()} loading={true} />);
    expect(screen.getByRole("button", {name: /analyzing/i})).toBeDisabled();
  });

  it("displays error when analysis callback fails", async () => {
    const user = userEvent.setup();
    const onAnalyze = vi.fn().mockRejectedValue(new Error("Analysis failed"));

    render(<AnalyzeForm onAnalyze={onAnalyze} loading={false} />);

    await user.type(
      screen.getByLabelText(/paste job description/i),
      "Software internship details"
    );

    await user.click(screen.getByRole("button", {name: /analyze opportunity/i}));
    expect(await screen.findByText("Analysis failed")).toBeInTheDocument();
  });

  it("uploads a valid image and submits the image file", async () => {
    const user = userEvent.setup();
    const onAnalyze = vi.fn().mockResolvedValue(undefined);

    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test-image-preview");

    render(<AnalyzeForm onAnalyze={onAnalyze} loading={false} />);

    const file = new File( ["image-content"], "offer.png", { type: "image/png" });
    const fileInput = document.querySelector('input[type="file"]');
    await user.upload(fileInput, file);

    expect(screen.getByAltText("Uploaded job posting")).toHaveAttribute(
      "src",
      "blob:test-image-preview"
    );

    await user.click(screen.getByRole("button", {name: /analyze opportunity/i}));

    expect(onAnalyze).toHaveBeenCalledWith({
      description: "",
      image: file,
    });
  });
  
  it("rejects a non-image file", async () => {
    const user = userEvent.setup({ applyAccept: false });

    render(<AnalyzeForm onAnalyze={vi.fn()} loading={false} />);

    const file = new File( ["text content"], "document.txt", { type: "text/plain" });
    const fileInput = document.querySelector('input[type="file"]');
    await user.upload(fileInput, file);

    expect(fileInput.files[0]).toBe(file);
    expect(await screen.findByText(/please upload a valid image file/i)).toBeInTheDocument();
  });

});