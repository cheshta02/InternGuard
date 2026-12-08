import {describe, it, expect, vi} from "vitest";
import { render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RiskResult from "../../../components/analyze/RiskResult";

const sampleResult = {
  riskScore: 75,
  riskLevel: "HIGH RISK",
  job_title: "Software Developer Intern",
  company_name: "Example Technologies",
  summary: "Several warning signs were found.",
  riskPoints: [
    {
      title: "Registration fee requested",
      description: "The applicant is asked to pay before selection.",
      severity: "HIGH",
      points: 25,
      evidence: "The post requests a registration fee.",
    },
  ],
  positive_signals: [ "The role has a detailed description.",],
  suggestions: [ "Verify the company independently.",],
  recommendation: "Do not pay before verifying the employer.",
};

describe("RiskResult UI Tests", () => {

  it("renders nothing when result is null", () => {
    const { container } = render( <RiskResult result={null} onReset={vi.fn()} /> );
    expect(container.firstChild).toBeNull();
  });

  it("displays the analysis result heading", () => {
    render( <RiskResult result={sampleResult} onReset={vi.fn()} />);
    expect(screen.getByText("ANALYSIS RESULT")).toBeInTheDocument();
  });

  it("displays the risk score and risk level", () => {
    render( <RiskResult result={sampleResult} onReset={vi.fn()} />);
    expect(screen.getByText("75")).toBeInTheDocument();
    expect(screen.getByText("HIGH RISK")).toBeInTheDocument();
  });

  it("displays company name and job title", () => {
    render(<RiskResult result={sampleResult} onReset={vi.fn()} />);
    expect(screen.getByText("Example Technologies")).toBeInTheDocument();
    expect( screen.getByText("Software Developer Intern")).toBeInTheDocument();
  });

  it("displays the risk analysis summary", () => {
    render( <RiskResult result={sampleResult} onReset={vi.fn()} />);
    expect(screen.getByText("Several warning signs were found.")).toBeInTheDocument();
  });

  it("displays positive signals and suggestions", () => {
    render( <RiskResult result={sampleResult} onReset={vi.fn()} /> );
    expect(screen.getByText( "The role has a detailed description.")).toBeInTheDocument();
    expect(screen.getByText( "Verify the company independently.")).toBeInTheDocument();
  });

  it("displays the final recommendation", () => {
    render( <RiskResult result={sampleResult} onReset={vi.fn()} />);
    expect(screen.getByText( "Do not pay before verifying the employer." )).toBeInTheDocument();
  });

  it("calls onReset when Analyze Another is clicked", async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(<RiskResult result={sampleResult}  onReset={onReset} />);

    await user.click(screen.getByRole("button", { name: /analyze another/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("uses default score and level when values are missing", () => {

    render(
      <RiskResult
        result={{
          summary: "No summary available.",
          riskPoints: [],
        }}
        onReset={vi.fn()}
      />
    );

    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("LOW RISK")).toBeInTheDocument();
    expect(screen.getByText("Internship / Job Opportunity")).toBeInTheDocument();
  });

});
