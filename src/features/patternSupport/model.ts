import type { JournalEntry } from '../../types/journal';

/** User reports and interpretations remain distinct. Nothing here infers a perpetrator. */
export type Concern = 'work-interference' | 'unwanted-contact' | 'boundaries' | 'exclusion' | 'privacy';
export type ResponseGoal = 'document' | 'protect' | 'support' | 'recover';

export interface PatternSuggestion {
  id: Concern;
  title: string;
  entryIds: string[];
  matchedPhrases: string[];
  explanation: string;
  actions: string[];
  /** Always exploratory: never a claim about someone's intentions. */
  status: 'option-to-explore';
}

export interface IncidentRecord {
  id: string;
  entryId: string;
  eventDate: string;
  recordedAt: string;
  observation: string;
  interpretation: string;
  impact: string;
  evidenceNotes: string;
  /** User-created link IDs only. Never auto-generated as assertions. */
  relatedIncidentIds: string[];
}

const categories: Record<Concern, { title: string; terms: RegExp[]; explanation: string; actions: string[] }> = {
  'work-interference': {
    title: 'Possible work or study interference',
    terms: [/interfer(?:e|ed|ence|ing)/i, /sabotag/i, /my work/i, /presentation/i, /assignment/i, /project/i],
    explanation: 'Several entries mention work, study, or opportunities. Would exploring possible interference and protecting your work be useful?',
    actions: ['Keep original copies of work and messages.', 'Write down specific disruptions and their impact.', 'Review relevant workplace or school reporting procedures.'],
  },
  'unwanted-contact': {
    title: 'Unwanted contact or safety concerns',
    terms: [/follow(?:ed|ing)? me/i, /stalk/i, /unwanted contact/i, /threaten/i, /repeated calls/i, /show(?:ed|ing)? up/i],
    explanation: 'These entries mention unwanted contact or safety concerns. You can explore stalking resources and safety planning without deciding anyone\'s motive.',
    actions: ['Record dates, contact methods, and exact communications.', 'Consider a confidential stalking advocate.', 'If there is immediate danger, contact emergency services.'],
  },
  boundaries: {
    title: 'Repeated boundary concerns',
    terms: [/boundar(?:y|ies)/i, /said no/i, /didn't respect/i, /ignored my request/i, /pressure(?:d|ing)? me/i, /uncomfortable/i, /left (?:me )?out/i],
    explanation: 'Your entries mention boundaries or discomfort. Would you like to plan a boundary or reduce contact?',
    actions: ['Identify the boundary you want to set.', 'Choose a low-conflict communication approach.', 'Identify supportive people outside the situation.'],
  },
  exclusion: {
    title: 'Possible exclusion or retaliation',
    terms: [/exclud/i, /left (?:me )?out/i, /retaliat/i, /not invited/i, /unequal treatment/i, /unfair/i],
    explanation: 'Some entries describe exclusion or concerns about unfair treatment. You could explore the written criteria and possible review options.',
    actions: ['Save invitation and eligibility communications.', 'Ask for written criteria where appropriate.', 'Explore a confidential appeal or advice channel.'],
  },
  privacy: {
    title: 'Privacy or access concerns',
    terms: [/privacy/i, /unauthori[sz]ed/i, /opened my door/i, /accessed my/i, /private/i, /personal/i],
    explanation: 'Some entries mention private information or access concerns. You can document access and review practical privacy safeguards.',
    actions: ['Secure accounts and physical documents.', 'Save relevant access logs or communications.', 'Request a written explanation of relevant access policies.'],
  },
};

/** Conservative opt-in keyword surfacing, not AI classification or evidence of coordination. */
export function suggestPatterns(entries: JournalEntry[]): PatternSuggestion[] {
  return (Object.entries(categories) as [Concern, (typeof categories)[Concern]][])
    .map(([id, config]) => {
      const matches = entries.map(e => ({
        entry: e,
        terms: config.terms.filter(term => term.test(e.text)).map(term => term.source),
      })).filter(match => match.terms.length > 0);
      if (matches.length < 2) return null;
      return {
        id,
        title: config.title,
        entryIds: matches.map(m => m.entry.id),
        matchedPhrases: [...new Set(matches.flatMap(m => m.terms))],
        explanation: config.explanation,
        actions: config.actions,
        status: 'option-to-explore' as const,
      };
    }).filter((suggestion): suggestion is PatternSuggestion => suggestion !== null);
}
