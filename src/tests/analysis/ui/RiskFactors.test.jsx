import {describe, it, expect} from "vitest";
import {render,screen} from "@testing-library/react";
import RiskFactors from "../../../components/analyze/RiskFactors";

describe("RiskFactors UI Tests", () => {

  it("displays empty message when no risk factors exist", () => {
    render(<RiskFactors factors={[]} />);
    expect(screen.getByText( "No specific risk signals were detected.")).toBeInTheDocument();
  });

  it("displays risk factor title and description", () => {

    const factors = [
      {
        title: "Payment request",
        description: "The applicant must pay a fee.",
        severity: "HIGH",
        points: 25,
      },
    ];

    render(<RiskFactors factors={factors} />);

    expect(screen.getByText("Payment request")).toBeInTheDocument();
    expect(screen.getByText("The applicant must pay a fee.")).toBeInTheDocument();
  });

  it("displays severity levels correctly", () => {
    const factors = [
      {
        title: "Payment request",
        description: "Payment required.",
        severity: "HIGH",
        points: 25,
      },
      {
        title: "Urgent response",
        description: "Quick response required.",
        severity: "MEDIUM",
        points: 7,
      },
      {
        title: "Unusual offer",
        description: "Some unusual conditions exist.",
        severity: "LOW",
        points: 4,
      },
    ];

    render(<RiskFactors factors={factors} />);

    expect(screen.getByText("HIGH")).toBeInTheDocument();
    expect(screen.getByText("MEDIUM")).toBeInTheDocument();
    expect(screen.getByText("LOW")).toBeInTheDocument();
  });

  it("displays points awarded for each risk factor", () => {

    const factors = [
      {
        title: "Payment request",
        description: "Payment required.",
        severity: "HIGH",
        points: 25,
      },
      {
        title: "Urgent response",
        description: "Quick response required.",
        severity: "MEDIUM",
        points: 7,
      },
    ];

    render(<RiskFactors factors={factors} />);

    expect(screen.getByText("+25")).toBeInTheDocument();
    expect(screen.getByText("+7")).toBeInTheDocument();
  });

  it("displays evidence when evidence is available", () => {

    const factors = [
      {
        title: "Suspicious offer",
        description: "The offer has unusual terms.",
        severity: "HIGH",
        points: 25,
        evidence: "The offer asks for an advance payment.",
      },
    ];

    render(<RiskFactors factors={factors} />);
    expect(screen.getByText("Evidence:")).toBeInTheDocument();
    expect(screen.getByText("The offer asks for an advance payment.")).toBeInTheDocument();
  });

  it("does not display evidence when it is missing", () => {

    const factors = [
      {
        title: "Vague employer",
        description: "Employer details are incomplete.",
        severity: "MEDIUM",
        points: 7,
      },
    ];

    render(<RiskFactors factors={factors} />);

    expect(screen.getByText("Vague employer")).toBeInTheDocument();
    expect(screen.queryByText("Evidence:")).not.toBeInTheDocument();
  });

});
