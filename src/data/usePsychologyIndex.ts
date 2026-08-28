import rawIndex from "./psychologyIndex.json";
import type { PsychologyConcept, PsychologyIndex } from "../types/psychology";

const psychologyIndex = rawIndex as PsychologyIndex;

export function getAllConcepts(): PsychologyConcept[] {
  return psychologyIndex.concepts;
}

export function getConceptsByBranch(branch: string): PsychologyConcept[] {
  return psychologyIndex.concepts.filter((concept) => concept.branch === branch);
}

export function getConceptById(id: number): PsychologyConcept | undefined {
  return psychologyIndex.concepts.find((concept) => concept.id === id);
}

export function getConceptByName(name: string): PsychologyConcept | undefined {
  return psychologyIndex.concepts.find((concept) => concept.name === name);
}

export function searchConceptsByTag(tag: string): PsychologyConcept[] {
  const needle = tag.toLowerCase();
  return psychologyIndex.concepts.filter((concept) =>
    concept.tags.some((t) => t.toLowerCase() === needle)
  );
}

export function getAllBranches(): string[] {
  return psychologyIndex.branches;
}
