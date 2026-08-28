export interface PsychologyConcept {
  id: number;
  name: string;
  branch: string;
  definition: string;
  research_basis: string;
  signs_in_entry: string | null;
  confidence: "standard" | "lower";
  confidence_note: string | null;
  tags: string[];
}

export interface PsychologyIndex {
  version: string;
  generated: string;
  total_concepts: number;
  branches: string[];
  concepts: PsychologyConcept[];
}
