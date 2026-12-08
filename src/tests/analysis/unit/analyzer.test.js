import { describe, it, expect } from "vitest";
import { calculateRiskScore, buildFinalAnalysis} from "../../../utils/analyzer";

describe("calculateRiskScore", () => {

  it("returns zero score when analysis is null", () => {
    const result = calculateRiskScore(null);

    expect(result).toEqual({
      score: 0,
      level: "LOW RISK",
      points: [],
    });
  });

  it("returns zero score when risk_signals is missing", () => {
    const result = calculateRiskScore({summary: "No risks found"});

    expect(result.score).toBe(0);
    expect(result.level).toBe("LOW RISK");
    expect(result.points).toEqual([]);
  });

  it("calculates HIGH severity payment risk correctly", () => {
    const analysis = {
      risk_signals: [
        {
          title: "Registration fee required",
          description: "Payment is required before selection.",
          evidence: "Pay a registration fee.",
          severity: "HIGH",
        },
      ],
    };

    const result = calculateRiskScore(analysis);

    expect(result.score).toBe(25);
    expect(result.level).toBe("LOW RISK");
    expect(result.points[0].category).toBe("payment");
    expect(result.points[0].points).toBe(25);
  });

  it("calculates MEDIUM severity using the correct multiplier", () => {
    const analysis = {
      risk_signals: [
        {
          title: "Payment request",
          description: "A deposit is required.",
          severity: "MEDIUM",
        },
      ],
    };

    const result = calculateRiskScore(analysis);

    expect(result.score).toBe(18);
    expect(result.points[0].severity).toBe("MEDIUM");
  });

  it("calculates LOW severity using the correct multiplier", () => {
    const analysis = {
      risk_signals: [
        {
          title: "Payment request",
          description: "Money is requested.",
          severity: "LOW",
        },
      ],
    };

    const result = calculateRiskScore(analysis);

    expect(result.score).toBe(10);
    expect(result.points[0].severity).toBe("LOW");
  });

  it("identifies sensitive information risks", () => {
    const analysis = {
      risk_signals: [
        {
          title: "Bank details requested",
          description: "Share your OTP and password.",
          severity: "HIGH",
        },
      ],
    };

    const result = calculateRiskScore(analysis);

    expect(result.points[0].category).toBe("sensitive_information");
    expect(result.score).toBe(20);
  });

  it("classifies MEDIUM RISK correctly", () => {
    const analysis = {
      risk_signals: [
        {
          title: "Guaranteed employment",
          description: "Guaranteed job placement.",
          severity: "HIGH",
        },
        {
          title: "Bank details",
          description: "Sensitive information requested.",
          severity: "HIGH",
        },
      ],
    };

    const result = calculateRiskScore(analysis);

    expect(result.score).toBe(40);
    expect(result.level).toBe("MEDIUM RISK");
  });

  it("classifies HIGH RISK correctly", () => {
    const analysis = {
      risk_signals: [
        {
          title: "Registration fee",
          description: "Payment required.",
          severity: "HIGH",
        },
        {
          title: "Bank details",
          description: "Sensitive information requested.",
          severity: "HIGH",
        },
        {
          title: "Guaranteed job",
          description: "Guaranteed employment.",
          severity: "HIGH",
        },
      ],
    };

    const result = calculateRiskScore(analysis);

    expect(result.score).toBe(65);
    expect(result.level).toBe("HIGH RISK");
  });

  it("does not allow score to exceed 100", () => {
    const analysis = {
      risk_signals: Array.from({ length: 8 }, (_, index) => ({
        title: `Payment request ${index}`,
        description: "Registration fee required.",
        severity: "HIGH",
      })),
    };

    const result = calculateRiskScore(analysis);

    expect(result.score).toBe(100);
    expect(result.level).toBe("HIGH RISK");
  });

  it("assigns other category to unknown risk signals", () => {
    const analysis = {
      risk_signals: [
        {
          title: "Unusual activity",
          description: "Something unusual was detected.",
          severity: "HIGH",
        },
      ],
    };

    const result = calculateRiskScore(analysis);

    expect(result.points[0].category).toBe("other");
    expect(result.points[0].points).toBe(5);
  });
});

describe("buildFinalAnalysis", () => {

  it("adds risk score and risk level to AI analysis", () => {
    const aiAnalysis = {
      summary: "Some warning signs were detected.",
      company_name: "Example Technologies",
      job_title: "Frontend Intern",
      risk_signals: [
        {
          title: "Registration fee",
          description: "Payment is requested.",
          severity: "HIGH",
          evidence: "Registration fee required.",
        },
      ],
      positive_signals: ["Job responsibilities are mentioned.",],
      recommendation: "Verify the employer.",
      suggestions: [ "Check the official company website.", ],
    };

    const result = buildFinalAnalysis(aiAnalysis);

    expect(result.riskScore).toBe(25);
    expect(result.riskLevel).toBe("LOW RISK");
    expect(result.riskPoints).toHaveLength(1);
    expect(result.company_name).toBe("Example Technologies");
    expect(result.riskPoints[0].category).toBe("payment");
  });

});
