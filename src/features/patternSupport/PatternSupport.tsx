import { useMemo, useState } from 'react';
import type { JournalEntry } from '../../types/journal';
import { suggestPatterns, type ResponseGoal } from './model';

interface Props {
  entries: JournalEntry[];
}

const goalOptions: { id: ResponseGoal; text: string }[] = [
  { id: 'document', text: 'Document what happened' },
  { id: 'protect', text: 'Protect my work and boundaries' },
  { id: 'support', text: 'Find an independent support resource' },
  { id: 'recover', text: 'Rebuild confidence and move forward' },
];

export default function PatternSupport({ entries }: Props) {
  const suggestions = useMemo(() => suggestPatterns(entries), [entries]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [goal, setGoal] = useState<ResponseGoal>('document');

  const visible = suggestions.filter(s => !dismissed.includes(s.id));

  return (
    <section aria-labelledby="support-pattern-heading" className="mt-10">
      <h2 id="support-pattern-heading" className="font-serif-display text-2xl text-plum-900">
        Explore patterns & next steps
      </h2>
      <p className="mt-2 text-sm text-charcoal-soft">
        Private, optional suggestions based on words in your entries. These are
        not findings about anyone's motives or proof of a connection. You decide
        what to explore.
      </p>

      {entries.length === 0 && (
        <p className="mt-4 text-charcoal-soft">Add journal entries to begin exploring.</p>
      )}

      {entries.length > 0 && visible.length === 0 && (
        <p className="mt-4 text-charcoal-soft">
          No recurring themes to suggest yet. You can continue journaling at your own pace.
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {visible.map(s => (
          <article
            key={s.id}
            className="rounded-2xl border border-plum-100 bg-paper p-5"
          >
            <h3 className="font-medium text-plum-900">{s.title}</h3>
            <p className="mt-2 text-sm text-charcoal-soft">{s.explanation}</p>
            <p className="mt-2 text-xs text-charcoal-soft">
              Mentioned in {s.entryIds.length} entries. No automatic connection between
              incidents is assumed.
            </p>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                className="rounded-full bg-plum-600 px-4 py-2 text-sm text-cream hover:bg-plum-700 transition-colors"
                onClick={() => setSelected(selected === s.id ? null : s.id)}
              >
                Explore options
              </button>
              <button
                type="button"
                className="text-sm text-charcoal-soft underline hover:no-underline"
                onClick={() => setDismissed(p => [...p, s.id])}
              >
                Dismiss
              </button>
            </div>

            {selected === s.id && (
              <div className="mt-4 border-t border-plum-100 pt-4">
                <p className="font-medium text-sm text-charcoal">What would help you most?</p>
                <select
                  aria-label="Choose support goal"
                  className="mt-2 w-full rounded-lg border border-plum-100 bg-cream p-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-plum-600"
                  value={goal}
                  onChange={e => setGoal(e.target.value as ResponseGoal)}
                >
                  {goalOptions.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.text}
                    </option>
                  ))}
                </select>

                {goal === 'document' && (
                  <p className="mt-3 text-sm text-charcoal-soft">
                    Record dates, exactly what happened, who directly witnessed it, saved
                    documents, your interpretation, and its impact in separate fields.
                  </p>
                )}
                {goal === 'protect' && (
                  <p className="mt-3 text-sm text-charcoal-soft">
                    Protect originals, review access permissions, set boundaries, and choose
                    low-risk steps you control.
                  </p>
                )}
                {goal === 'support' && (
                  <p className="mt-3 text-sm text-charcoal-soft">
                    Consider a trusted advocate, counselor, employee assistance program, school
                    ombudsperson, or qualified legal professional as relevant.
                  </p>
                )}
                {goal === 'recover' && (
                  <p className="mt-3 text-sm text-charcoal-soft">
                    Identify one manageable step toward study, work, confidence, or a safer
                    environment without needing to resolve others' motives.
                  </p>
                )}

                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-charcoal-soft">
                  {s.actions.map(a => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
