/**
 * Safety Recommendation Detector
 * Scans incident records for concerning patterns
 * Keyword-based detection with confidence scoring
 */

import type { IncidentRecord } from "../../types/journal";
import { getTopRecommendations, type SafetyRecommendation } from "../../data/safetyRecommendations";

export interface SafetyConcern {
  type:
    | "workplace"
    | "stalking"
    | "bullying"
    | "harassment"
    | "coercive_control"
    | "retaliation";
  confidence: number; // 0-1
  keywords: string[]; // Which keywords triggered detection
  severity: "low" | "medium" | "high"; // Based on keyword strength and count
}

/**
 * Keyword database for concern detection
 * Each entry has keywords that indicate a concern type
 * Keywords are case-insensitive
 */
const CONCERN_KEYWORDS: Record<string, string[]> = {
  workplace: [
    // Performance/competence
    "incompetent",
    "incompetence",
    "poor performance",
    "performance review",
    "failed",
    "failure",
    "criticized",
    "criticism",
    "blamed",
    "blaming",
    "fault",
    "mistake",
    "error",

    // Job security
    "fire",
    "fired",
    "termination",
    "terminate",
    "layoff",
    "layoffs",
    "job security",
    "scared of losing job",
    "worried about job",

    // Deadlines/workload
    "impossible deadline",
    "unrealistic deadline",
    "overwhelming",
    "unreasonable workload",
    "too much work",
    "burnout",

    // Authority/control
    "manager",
    "supervisor",
    "boss",
    "authority",
    "power",
    "control",
    "managed",
    "supervised",
  ],

  stalking: [
    // Following/pursuing
    "follow",
    "followed",
    "stalking",
    "stalked",
    "pursue",
    "pursuit",
    "tracking",
    "tracked",
    "monitoring",
    "monitored",
    "watching",
    "watched",

    // Contact
    "repeated contact",
    "unwanted contact",
    "persistent contact",
    "harassment calls",
    "harassment messages",
    "constant messages",
    "won't leave me alone",

    // Location
    "shows up",
    "appears at",
    "unexpected visit",
    "knows where",
    "finding me",
    "appear",
    "appearing",
    "location",

    // Fear/intimidation
    "scared",
    "frightened",
    "threatened",
    "threatening",
    "fear",
    "uncomfortable",
    "uneasy",
  ],

  bullying: [
    // Exclusion
    "excluded",
    "exclusion",
    "left out",
    "not invited",
    "not included",
    "isolated",
    "isolation",

    // Mockery/humiliation
    "mocked",
    "mocking",
    "made fun of",
    "laughed at",
    "ridiculed",
    "ridicule",
    "humiliated",
    "humiliation",
    "embarrassed",
    "embarrassing",
    "shame",
    "shamed",

    // Rumors
    "rumors",
    "rumor",
    "gossip",
    "spreading",
    "spreading rumors",
    "talked about",
    "behind my back",

    // Group behavior
    "group",
    "ganged up",
    "everyone",
    "clique",
    "crowd",
    "joined in",
  ],

  harassment: [
    // Targeted behavior
    "targeted",
    "targeting",
    "singling out",
    "picked on",
    "unfair treatment",
    "singled out",

    // Multiple perpetrators
    "multiple",
    "several",
    "group harassment",
    "coordinated",
    "coordinating",
    "working together",
    "in on it",
    "collaborated",
    "coordination",

    // Pattern
    "pattern",
    "patterns",
    "continues",
    "ongoing",
    "repeated",
    "constant",
    "persistent",

    // Legal
    "harassment",
    "harassed",
    "harassing",
    "hostile",
    "hostile environment",
  ],

  coercive_control: [
    // Isolation
    "isolat",
    "isolated",
    "isolation",
    "separated from",
    "cut off from",
    "can't see",
    "can't talk to",
    "forbid",
    "forbidden",

    // Monitoring
    "monitoring",
    "monitored",
    "watches",
    "watching",
    "tracked",
    "tracking",
    "controlled",
    "controlling",
    "accounts",
    "passwords",
    "check my",

    // Economic control
    "financial control",
    "money control",
    "can't spend",
    "controls money",
    "allowance",
    "can't work",
    "prevent from working",

    // Intimidation
    "threatens",
    "threatening",
    "intimidates",
    "intimidation",
    "scared",
    "afraid",
    "fearful",
    "comply",
    "obey",
  ],

  retaliation: [
    // Retaliation
    "retaliation",
    "retaliatory",
    "retaliated",
    "punished",
    "punishment",
    "revenge",
    "vindictive",

    // Reporting context
    "reported",
    "complained",
    "spoke up",
    "said something",
    "told",

    // After speaking up
    "after i",
    "once i",
    "when i",
    "since i",
    "after reporting",
    "after complaining",

    // Consequences
    "worse",
    "getting worse",
    "escalated",
    "escalating",
    "intensified",
    "intensifying",
    "denied",
    "blocked",
  ],
};

/**
 * Detect safety concerns in an incident
 * Returns array of detected concerns with confidence scores
 */
export function detectSafetyConcerns(incident: IncidentRecord): SafetyConcern[] {
  const concerns: SafetyConcern[] = [];

  // Combine all searchable text
  const searchText = `${incident.observation} ${incident.interpretation} ${incident.impact}`.toLowerCase();

  // Check each concern type
  for (const [concernType, keywords] of Object.entries(CONCERN_KEYWORDS)) {
    const matchedKeywords: string[] = [];
    let keywordCount = 0;

    // Count keyword matches
    for (const keyword of keywords) {
      if (searchText.includes(keyword.toLowerCase())) {
        matchedKeywords.push(keyword);
        keywordCount += 1;
      }
    }

    // If we found keywords, calculate confidence
    if (keywordCount > 0) {
      // Confidence based on keyword count relative to total keywords for that type
      const baseConfidence = Math.min(keywordCount / keywords.length, 1);

      // Boost confidence if keywords appear multiple times
      const totalMatches = matchedKeywords.reduce((sum, kw) => {
        const regex = new RegExp(kw.toLowerCase(), "g");
        const matches = searchText.match(regex);
        return sum + (matches ? matches.length : 0);
      }, 0);

      const matchBoost = Math.min(totalMatches / (keywordCount * 2), 0.3);
      const confidence = Math.min(baseConfidence + matchBoost, 1);

      // Determine severity based on keyword strength
      let severity: "low" | "medium" | "high" = "low";
      if (confidence > 0.7) {
        severity = "high";
      } else if (confidence > 0.4) {
        severity = "medium";
      }

      concerns.push({
        type: concernType as SafetyConcern["type"],
        confidence: parseFloat(confidence.toFixed(2)),
        keywords: matchedKeywords,
        severity,
      });
    }
  }

  // Sort by confidence (highest first)
  return concerns.sort((a, b) => b.confidence - a.confidence);
}

/**
 * Get safety score for an incident (0-100)
 * Based on detected concerns and their severity
 */
export function getSafetyScore(incident: IncidentRecord): number {
  const concerns = detectSafetyConcerns(incident);

  if (concerns.length === 0) {
    return 0;
  }

  // Weight by severity
  const severityWeights = { low: 20, medium: 50, high: 100 };

  const scores = concerns.map((c) => {
    const baseScore = severityWeights[c.severity];
    return baseScore * c.confidence;
  });

  // Use top score + bonus for multiple concerns
  // This ensures high-severity single concerns score high,
  // but multiple concerns also compound the score
  const topScore = Math.max(...scores);
  const secondaryBonus = concerns.length > 1 ? Math.min(scores.slice(1).reduce((a, b) => a + b, 0) / 3, 30) : 0;
  
  const totalScore = Math.min(topScore + secondaryBonus, 100);
  return Math.round(totalScore);
}

/**
 * Get safety level description for a score
 */
export function getSafetyLevelDescription(score: number): string {
  if (score === 0) {
    return "No significant concerns detected";
  }

  if (score < 25) {
    return "Low concern - general negative experience";
  }

  if (score < 50) {
    return "Moderate concern - patterns worth documenting";
  }

  if (score < 75) {
    return "High concern - consider support resources";
  }

  return "Very high concern - prioritize safety planning";
}

/**
 * Get color for safety score visualization
 */
export function getSafetyScoreColor(score: number): "gray" | "green" | "yellow" | "red" {
  if (score === 0) return "gray";
  if (score < 25) return "green";
  if (score < 50) return "yellow";
  return "red";
}

/**
 * Get recommendations based on detected concerns
 */
export function getRecommendationsForIncident(incident: IncidentRecord): SafetyRecommendation[] {
  const concerns = detectSafetyConcerns(incident);

  if (concerns.length === 0) {
    return [];
  }

  // Get top 2 concern types
  const topConcerns = concerns.slice(0, 2);
  const recommendations: SafetyRecommendation[] = [];

  // Get recommendations for each top concern
  for (const concern of topConcerns) {
    const recs = getTopRecommendations(concern.type, 2);
    recommendations.push(...recs);
  }

  // Remove duplicates by ID
  const seen = new Set<string>();
  return recommendations.filter((rec) => {
    if (seen.has(rec.id)) {
      return false;
    }
    seen.add(rec.id);
    return true;
  });
}

/**
 * Get a summary of detected concerns for display
 */
export function getConcernsSummary(concerns: SafetyConcern[]): string {
  if (concerns.length === 0) {
    return "No significant concerns detected";
  }

  if (concerns.length === 1) {
    return `Potential ${concerns[0].type.replace(/_/g, " ")} (${(concerns[0].confidence * 100).toFixed(0)}% confidence)`;
  }

  const types = concerns.slice(0, 2).map((c) => c.type.replace(/_/g, " "));
  return `Multiple concerns detected: ${types.join(", ")}`;
}
