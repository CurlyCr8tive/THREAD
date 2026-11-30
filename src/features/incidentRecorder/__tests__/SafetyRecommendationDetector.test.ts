import { describe, it, expect } from "vitest";
import type { IncidentRecord } from "../../types/journal";
import {
  detectSafetyConcerns,
  getSafetyScore,
  getSafetyLevelDescription,
  getSafetyScoreColor,
  getRecommendationsForIncident,
  getConcernsSummary,
} from "../SafetyRecommendationDetector";
import { getRecommendationsByConcern } from "../../../data/safetyRecommendations";

describe("SafetyRecommendationDetector", () => {
  const baseIncident: IncidentRecord = {
    id: "test-1",
    entryId: "entry-1",
    eventDate: "2024-01-15",
    recordedAt: "2024-01-15T10:00:00Z",
    observation: "Had an interaction at work",
    interpretation: "Felt something",
    impact: "Some effect",
    evidenceNotes: "Notes",
    relatedIncidentIds: [],
  };

  describe("detectSafetyConcerns", () => {
    it("should detect workplace interference concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized my performance",
        interpretation: "Felt blamed for the team's failures",
        impact: "Worried about my job security",
      };

      const concerns = detectSafetyConcerns(incident);
      expect(concerns.length).toBeGreaterThan(0);
      expect(concerns[0].type).toBe("workplace");
      expect(concerns[0].confidence).toBeGreaterThan(0);
      expect(concerns[0].keywords.length).toBeGreaterThan(0);
    });

    it("should detect stalking concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Person follows me everywhere I go",
        interpretation: "Feel constantly monitored and watched",
        impact: "Scared and unable to leave home safely",
      };

      const concerns = detectSafetyConcerns(incident);
      const stalkingConcern = concerns.find((c) => c.type === "stalking");
      expect(stalkingConcern).toBeDefined();
      expect(stalkingConcern!.confidence).toBeGreaterThan(0.3);
    });

    it("should detect bullying concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Coworkers excluded me from team lunch",
        interpretation: "Felt isolated and mocked by the group",
        impact: "Humiliated and want to leave the job",
      };

      const concerns = detectSafetyConcerns(incident);
      const bullyingConcern = concerns.find((c) => c.type === "bullying");
      expect(bullyingConcern).toBeDefined();
    });

    it("should detect harassment concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Multiple coworkers targeted me with comments",
        interpretation: "Coordinated harassment from group",
        impact: "Unsafe at work",
      };

      const concerns = detectSafetyConcerns(incident);
      const harassmentConcern = concerns.find((c) => c.type === "harassment");
      expect(harassmentConcern).toBeDefined();
    });

    it("should detect coercive control concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Person controls my finances and monitors all activity",
        interpretation: "Feel trapped and isolated",
        impact: "No freedom or independence",
      };

      const concerns = detectSafetyConcerns(incident);
      const controlConcern = concerns.find((c) => c.type === "coercive_control");
      expect(controlConcern).toBeDefined();
    });

    it("should detect retaliation concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "After I reported the problem, treatment got much worse",
        interpretation: "They are punishing me for speaking up",
        impact: "Regret saying anything",
      };

      const concerns = detectSafetyConcerns(incident);
      const retaliationConcern = concerns.find((c) => c.type === "retaliation");
      expect(retaliationConcern).toBeDefined();
    });

    it("should return empty array for benign incidents", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Had a pleasant day at work",
        interpretation: "Felt good about my contributions",
        impact: "Motivated and happy",
      };

      const concerns = detectSafetyConcerns(incident);
      expect(concerns).toHaveLength(0);
    });

    it("should handle case-insensitive keyword matching", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "MANAGER CRITICIZED MY PERFORMANCE",
        interpretation: "FELT BLAMED",
        impact: "WORRIED ABOUT JOB SECURITY",
      };

      const concerns = detectSafetyConcerns(incident);
      expect(concerns.length).toBeGreaterThan(0);
      expect(concerns[0].type).toBe("workplace");
    });

    it("should detect multiple concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation:
          "Manager criticized me, excluded me from meetings, and follows me around the office",
        interpretation: "Feel targeted and isolated with no job security",
        impact: "Scared and humiliated",
      };

      const concerns = detectSafetyConcerns(incident);
      expect(concerns.length).toBeGreaterThan(1);
    });

    it("should sort concerns by confidence (highest first)", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation:
          "Manager criticized performance, also excluded from meetings",
        interpretation: "Felt blamed and isolated",
        impact: "Worried about job",
      };

      const concerns = detectSafetyConcerns(incident);
      for (let i = 0; i < concerns.length - 1; i++) {
        expect(concerns[i].confidence).toBeGreaterThanOrEqual(concerns[i + 1].confidence);
      }
    });

    it("should include matched keywords in results", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized my performance review",
        interpretation: "Felt blamed",
        impact: "",
      };

      const concerns = detectSafetyConcerns(incident);
      const workplaceConcern = concerns.find((c) => c.type === "workplace");
      expect(workplaceConcern?.keywords.length).toBeGreaterThan(0);
      expect(workplaceConcern?.keywords).toContain("criticized");
    });

    it("should calculate confidence correctly", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized performance",
        interpretation: "Felt blamed",
        impact: "Worried",
      };

      const concerns = detectSafetyConcerns(incident);
      const workplaceConcern = concerns.find((c) => c.type === "workplace");
      
      expect(workplaceConcern!.confidence).toBeGreaterThan(0);
      expect(workplaceConcern!.confidence).toBeLessThanOrEqual(1);
    });
  });

  describe("getSafetyScore", () => {
    it("should return 0 for benign incidents", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Pleasant day",
        interpretation: "Felt good",
        impact: "Happy",
      };

      expect(getSafetyScore(incident)).toBe(0);
    });

    it("should return higher score for more concerning incidents", () => {
      const benignIncident: IncidentRecord = {
        ...baseIncident,
        observation: "Slight criticism",
        interpretation: "Felt a bit worried",
        impact: "Minor effect",
      };

      const severIncident: IncidentRecord = {
        ...baseIncident,
        observation:
          "Manager criticized performance harshly, threatened job security, isolated from team",
        interpretation: "Felt humiliated and scared",
        impact: "Cannot focus, scared of losing job",
      };

      const benignScore = getSafetyScore(benignIncident);
      const severScore = getSafetyScore(severIncident);

      expect(severScore).toBeGreaterThan(benignScore);
    });

    it("should return score between 0 and 100", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation:
          "Manager criticized performance, threatened job, excluded me, monitored work",
        interpretation: "Felt blamed, isolated, controlled",
        impact: "Scared and humiliated",
      };

      const score = getSafetyScore(incident);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it("should weight high-severity concerns more", () => {
      const highSeverity: IncidentRecord = {
        ...baseIncident,
        observation:
          "Person monitors me everywhere, controls finances, isolates me from family",
        interpretation: "Trapped and unable to escape",
        impact: "Severe psychological impact",
      };

      const score = getSafetyScore(highSeverity);
      expect(score).toBeGreaterThan(0);
    });
  });

  describe("getSafetyLevelDescription", () => {
    it("should describe score 0 as no concerns", () => {
      const description = getSafetyLevelDescription(0);
      expect(description.toLowerCase()).toContain("no");
      expect(description.toLowerCase()).toContain("concern");
    });

    it("should describe low scores appropriately", () => {
      const description = getSafetyLevelDescription(15);
      expect(description.toLowerCase()).toContain("low");
    });

    it("should describe moderate scores appropriately", () => {
      const description = getSafetyLevelDescription(40);
      expect(description.toLowerCase()).toContain("moderate");
    });

    it("should describe high scores appropriately", () => {
      const description = getSafetyLevelDescription(70);
      expect(description.toLowerCase()).toContain("high");
    });

    it("should describe very high scores appropriately", () => {
      const description = getSafetyLevelDescription(90);
      expect(description.toLowerCase()).toContain("very");
    });
  });

  describe("getSafetyScoreColor", () => {
    it("should return gray for 0 score", () => {
      expect(getSafetyScoreColor(0)).toBe("gray");
    });

    it("should return green for low scores", () => {
      expect(getSafetyScoreColor(15)).toBe("green");
    });

    it("should return yellow for moderate scores", () => {
      expect(getSafetyScoreColor(40)).toBe("yellow");
    });

    it("should return red for high scores", () => {
      expect(getSafetyScoreColor(70)).toBe("red");
    });

    it("should return red for very high scores", () => {
      expect(getSafetyScoreColor(100)).toBe("red");
    });
  });

  describe("getRecommendationsForIncident", () => {
    it("should return empty array for benign incidents", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Pleasant day",
        interpretation: "Felt good",
        impact: "Happy",
      };

      const recs = getRecommendationsForIncident(incident);
      expect(recs).toHaveLength(0);
    });

    it("should return recommendations for concerning incidents", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized performance",
        interpretation: "Felt blamed",
        impact: "Worried about job",
      };

      const recs = getRecommendationsForIncident(incident);
      expect(recs.length).toBeGreaterThan(0);
    });

    it("should include recommendations matching detected concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized me and I was excluded from meetings",
        interpretation: "Felt blamed and isolated",
        impact: "Worried and humiliated",
      };

      const recs = getRecommendationsForIncident(incident);
      
      // Should include workplace and/or bullying recommendations
      const concernTypes = recs.map((r) => r.concernType);
      expect(
        concernTypes.includes("workplace") ||
          concernTypes.includes("bullying") ||
          concernTypes.includes("harassment")
      ).toBe(true);
    });

    it("should not duplicate recommendations", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized performance",
        interpretation: "Felt blamed",
        impact: "Worried about job",
      };

      const recs = getRecommendationsForIncident(incident);
      const ids = recs.map((r) => r.id);
      const uniqueIds = new Set(ids);
      
      expect(ids.length).toBe(uniqueIds.size);
    });

    it("should return at most 4 recommendations", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation:
          "Manager criticized, excluded me, monitored me, isolated me, controlled me",
        interpretation: "Multiple severe concerns",
        impact: "Very scared",
      };

      const recs = getRecommendationsForIncident(incident);
      expect(recs.length).toBeLessThanOrEqual(4);
    });
  });

  describe("getConcernsSummary", () => {
    it("should handle no concerns", () => {
      const summary = getConcernsSummary([]);
      expect(summary.toLowerCase()).toContain("no");
    });

    it("should describe single concern", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized performance",
        interpretation: "Felt blamed",
        impact: "Worried",
      };

      const concerns = detectSafetyConcerns(incident);
      const summary = getConcernsSummary(concerns);
      
      expect(summary).toContain("workplace");
      expect(summary).toContain("confidence");
    });

    it("should describe multiple concerns", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager criticized and excluded me",
        interpretation: "Felt blamed and isolated",
        impact: "Worried and humiliated",
      };

      const concerns = detectSafetyConcerns(incident);
      const summary = getConcernsSummary(concerns);
      
      expect(summary).toContain("Multiple concerns");
    });
  });

  describe("Integration tests", () => {
    it("should handle complex real-world incident", () => {
      const incident: IncidentRecord = {
        ...baseIncident,
        observation:
          "After I reported the harassment, manager started criticizing my work more harshly, excluded me from key meetings, and I found out coworkers were spreading rumors about me",
        interpretation:
          "Feel targeted and blamed for things that aren't my fault. Isolated from the team. Scared about my job security",
        impact:
          "Cannot focus on work, feeling humiliated and anxious, worried about my future",
      };

      const concerns = detectSafetyConcerns(incident);
      expect(concerns.length).toBeGreaterThan(1);

      const score = getSafetyScore(incident);
      expect(score).toBeGreaterThan(40);

      const recs = getRecommendationsForIncident(incident);
      expect(recs.length).toBeGreaterThan(0);

      // Should include workplace and/or harassment recommendations
      const concernTypes = recs.map((r) => r.concernType);
      expect(
        concernTypes.includes("workplace") ||
          concernTypes.includes("harassment") ||
          concernTypes.includes("retaliation")
      ).toBe(true);
    });

    it("should gradually increase score with more incidents", () => {
      const mildIncident: IncidentRecord = {
        ...baseIncident,
        observation: "Manager made a critical comment",
        interpretation: "Felt a bit worried",
        impact: "Minor concern",
      };

      const severeIncident: IncidentRecord = {
        ...baseIncident,
        observation:
          "Manager harshly criticized me, threatened my job, isolated me from team, and prevents me from leaving",
        interpretation:
          "Feel blamed, scared, humiliated, and controlled by person in power",
        impact:
          "Cannot work effectively, psychological distress, want to leave job or escape",
      };

      const mildScore = getSafetyScore(mildIncident);
      const severeScore = getSafetyScore(severeIncident);

      expect(severeScore).toBeGreaterThan(mildScore);
    });

    it("should maintain recommendation database integrity", () => {
      const allConcernTypes = [
        "workplace",
        "stalking",
        "bullying",
        "harassment",
        "coercive_control",
        "retaliation",
      ] as const;

      for (const concernType of allConcernTypes) {
        const recs = getRecommendationsByConcern(concernType);
        expect(recs.length).toBeGreaterThan(0);
        
        // All recs should match concern type
        recs.forEach((rec) => {
          expect(rec.concernType).toBe(concernType);
        });
      }
    });
  });
});
