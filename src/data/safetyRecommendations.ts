/**
 * Safety Recommendations Database
 * Educational resources and information for incident support
 * Not legal advice - general information only
 */

export interface SafetyRecommendation {
  id: string;
  title: string;
  description: string;
  concernType:
    | "workplace"
    | "stalking"
    | "bullying"
    | "harassment"
    | "coercive_control"
    | "retaliation";
  resourceType: "education" | "planning" | "legal" | "support" | "documentation";
  url?: string;
  phoneNumber?: string;
  jurisdiction?: string; // e.g., "US", "US-CA", "Global"
  tags: string[];
}

export const SAFETY_RECOMMENDATIONS: SafetyRecommendation[] = [
  // Workplace Interference - Educational
  {
    id: "workplace-edu-1",
    title: "Understanding Workplace Interference",
    description:
      "Learn about different forms of workplace interference including performance criticism, deadline manipulation, and job security threats.",
    concernType: "workplace",
    resourceType: "education",
    tags: ["workplace", "patterns", "recognize"],
  },

  // Workplace Interference - Planning
  {
    id: "workplace-plan-1",
    title: "Document Workplace Incidents",
    description:
      "Tips for documenting workplace incidents: dates, times, witnesses, what happened, and how it affected you.",
    concernType: "workplace",
    resourceType: "documentation",
    tags: ["workplace", "evidence", "documentation"],
  },

  // Workplace Interference - Support
  {
    id: "workplace-support-1",
    title: "Workplace Rights & Protections",
    description:
      "Information about your legal protections at work, including anti-retaliation laws and accommodation rights.",
    concernType: "workplace",
    resourceType: "support",
    tags: ["workplace", "rights", "legal"],
  },

  // Stalking/Unwanted Contact - Educational
  {
    id: "stalking-edu-1",
    title: "Recognizing Stalking Behavior",
    description:
      "Stalking involves unwanted pursuit, monitoring, or contact that causes fear or distress. Learn to recognize patterns.",
    concernType: "stalking",
    resourceType: "education",
    tags: ["stalking", "patterns", "recognize", "safety"],
  },

  // Stalking/Unwanted Contact - Planning
  {
    id: "stalking-plan-1",
    title: "Safety Planning for Stalking",
    description:
      "Create a safety plan: secure your accounts, vary your routine, tell trusted people, and document all incidents.",
    concernType: "stalking",
    resourceType: "planning",
    tags: ["stalking", "safety", "planning"],
  },

  // Stalking/Unwanted Contact - Support
  {
    id: "stalking-support-1",
    title: "Stalking Resources & Help",
    description:
      "Information about protective orders, law enforcement options, and organizations that support stalking victims.",
    concernType: "stalking",
    resourceType: "support",
    tags: ["stalking", "legal", "support", "safety"],
  },

  // Bullying/Relational Aggression - Educational
  {
    id: "bullying-edu-1",
    title: "Understanding Bullying & Social Aggression",
    description:
      "Bullying includes exclusion, mockery, spreading rumors, or public humiliation. It can happen at any age.",
    concernType: "bullying",
    resourceType: "education",
    tags: ["bullying", "patterns", "recognize", "social"],
  },

  // Bullying/Relational Aggression - Planning
  {
    id: "bullying-plan-1",
    title: "Response Strategies for Bullying",
    description:
      "Build your support network, set boundaries, document incidents, and develop confidence strategies.",
    concernType: "bullying",
    resourceType: "planning",
    tags: ["bullying", "boundaries", "support"],
  },

  // Bullying/Relational Aggression - Support
  {
    id: "bullying-support-1",
    title: "Bullying Support & Resources",
    description:
      "Mental health resources, support groups, and organizations dedicated to helping bullying victims.",
    concernType: "bullying",
    resourceType: "support",
    tags: ["bullying", "mental-health", "support"],
  },

  // Coordinated Harassment - Educational
  {
    id: "harassment-edu-1",
    title: "Recognizing Coordinated Harassment",
    description:
      "When multiple people target you, it may be coordinated. Learn to identify patterns and connections.",
    concernType: "harassment",
    resourceType: "education",
    tags: ["harassment", "coordinated", "patterns"],
  },

  // Coordinated Harassment - Planning
  {
    id: "harassment-plan-1",
    title: "Documenting Coordinated Incidents",
    description:
      "Track all incidents with dates, times, participants, and connections. Create a timeline and relationship map.",
    concernType: "harassment",
    resourceType: "documentation",
    tags: ["harassment", "evidence", "coordination"],
  },

  // Coordinated Harassment - Support
  {
    id: "harassment-support-1",
    title: "Harassment Legal Options",
    description:
      "Information about filing complaints, restraining orders, and working with law enforcement on harassment cases.",
    concernType: "harassment",
    resourceType: "support",
    tags: ["harassment", "legal", "options"],
  },

  // Retaliation/Exclusion - Educational
  {
    id: "retaliation-edu-1",
    title: "Understanding Retaliation & Exclusion",
    description:
      "Retaliation is punishment for speaking up. Exclusion is systematic removal from group activities.",
    concernType: "retaliation",
    resourceType: "education",
    tags: ["retaliation", "exclusion", "patterns"],
  },

  // Retaliation/Exclusion - Planning
  {
    id: "retaliation-plan-1",
    title: "Protecting Yourself from Retaliation",
    description:
      "Report through proper channels, keep records, seek witnesses, and know your protections against retaliation.",
    concernType: "retaliation",
    resourceType: "planning",
    tags: ["retaliation", "protection", "documentation"],
  },

  // Retaliation/Exclusion - Support
  {
    id: "retaliation-support-1",
    title: "Anti-Retaliation Protections",
    description:
      "Federal and state laws protect people from retaliation for reporting harassment, discrimination, or safety concerns.",
    concernType: "retaliation",
    resourceType: "support",
    tags: ["retaliation", "legal", "protection"],
  },

  // Coercive Control - Educational
  {
    id: "coercive-control-edu-1",
    title: "Understanding Coercive Control",
    description:
      "Coercive control involves isolation, monitoring, economic control, or intimidation to dominate another person.",
    concernType: "coercive_control",
    resourceType: "education",
    tags: ["coercive-control", "patterns", "recognize"],
  },

  // Coercive Control - Planning
  {
    id: "coercive-control-plan-1",
    title: "Safety Planning for Coercive Control",
    description:
      "Build independence: secure finances, maintain outside relationships, have an emergency plan, and trust your instincts.",
    concernType: "coercive_control",
    resourceType: "planning",
    tags: ["coercive-control", "safety", "independence"],
  },

  // Coercive Control - Support
  {
    id: "coercive-control-support-1",
    title: "Coercive Control Resources",
    description:
      "Mental health support, shelters, hotlines, and organizations specializing in control and isolation cases.",
    concernType: "coercive_control",
    resourceType: "support",
    tags: ["coercive-control", "support", "safety"],
  },

  // General - Emotional Support
  {
    id: "general-support-1",
    title: "Mental Health Support",
    description:
      "Counseling, therapy, and support resources for processing difficult experiences and building resilience.",
    concernType: "workplace",
    resourceType: "support",
    tags: ["support", "mental-health", "general"],
  },
];

/**
 * Get recommendations for specific concern types
 */
export function getRecommendationsByConcern(
  concernType:
    | "workplace"
    | "stalking"
    | "bullying"
    | "harassment"
    | "coercive_control"
    | "retaliation"
): SafetyRecommendation[] {
  return SAFETY_RECOMMENDATIONS.filter((rec) => rec.concernType === concernType);
}

/**
 * Get recommendations of a specific type (education, planning, support, etc.)
 */
export function getRecommendationsByType(
  resourceType: "education" | "planning" | "legal" | "support" | "documentation"
): SafetyRecommendation[] {
  return SAFETY_RECOMMENDATIONS.filter((rec) => rec.resourceType === resourceType);
}

/**
 * Get top N recommendations for a concern (prioritize education, then planning, then support)
 */
export function getTopRecommendations(
  concernType:
    | "workplace"
    | "stalking"
    | "bullying"
    | "harassment"
    | "coercive_control"
    | "retaliation",
  limit: number = 3
): SafetyRecommendation[] {
  const recs = getRecommendationsByConcern(concernType);

  // Prioritize by resource type: education > planning > documentation > support > legal
  const priority = {
    education: 1,
    planning: 2,
    documentation: 3,
    support: 4,
    legal: 5,
  };

  return recs
    .sort((a, b) => (priority[a.resourceType] || 99) - (priority[b.resourceType] || 99))
    .slice(0, limit);
}
