import { useMemo } from "react";
import Card from "../components/Card";
import ThreadConfirmation from "../components/ThreadConfirmation";
import SupportResourceMenu from "../components/SupportResourceMenu";
import { demoThreadEntries } from "../data/demoThreads";
import { getBranchColor } from "../data/branchColors";
import { getConceptById } from "../data/usePsychologyIndex";
import { getTimeline } from "../utils/timelineUtils";
import { getSafetyScore, getSafetyScoreColor } from "../features/incidentRecorder/SafetyRecommendationDetector";
import type { CandidateThread, JournalEntry, IncidentRecord } from "../types/journal";

interface ThreadsProps {
  candidates: CandidateThread[];
  journalEntries: JournalEntry[];
  incidents: IncidentRecord[];
  onConfirmCandidate: (candidate: CandidateThread) => void;
  onEditCandidate: (candidate: CandidateThread, newConceptId: number) => void;
  onDismissCandidate: (candidate: CandidateThread) => void;
}

export default function Threads({
  candidates,
  journalEntries,
  incidents,
  onConfirmCandidate,
  onEditCandidate,
  onDismissCandidate,
}: ThreadsProps) {
  const pending = candidates.filter((c) => c.status === "pending");

  // Merge entries and incidents into a single timeline
  const timeline = useMemo(() => {
    return getTimeline(journalEntries, incidents);
  }, [journalEntries, incidents]);

  return (
    <div className="mx-auto max-w-3xl px-10 py-12">
      <header className="mb-8">
        <h1 className="font-serif-display text-3xl text-plum-900">Your Threads</h1>
        <p className="mt-2 text-[15px] text-charcoal-soft">
          Every entry is a thread. On their own they can feel like isolated
          moments — together, they start to tell a story.
        </p>
      </header>

      {pending.length > 0 && (
        <div className="mb-10">
          <h2 className="mb-3 text-sm font-medium tracking-wide text-plum-500 uppercase">
            Waiting for you
          </h2>
          <div className="flex flex-col gap-4">
            {pending.map((candidate) =>
              candidate.isSensitiveFlagged ? (
                <SupportResourceMenu key={candidate.id} />
              ) : (
                <ThreadConfirmation
                  key={candidate.id}
                  candidate={candidate}
                  onConfirm={onConfirmCandidate}
                  onEdit={onEditCandidate}
                  onDismiss={onDismissCandidate}
                />
              )
            )}
          </div>
        </div>
      )}

      {timeline.length > 0 && (
        <div className="mb-10">
          <h2 className="mb-3 text-sm font-medium tracking-wide text-plum-500 uppercase">
            Recently saved
          </h2>
          <div className="flex flex-col gap-4">
            {timeline.map((item) => {
              const isIncident = item.type === "incident";
              const data = item.data;

              if (isIncident) {
                // Render incident timeline item
                const incident = data as IncidentRecord;
                const safetyScore = getSafetyScore(incident);
                const scoreColor = getSafetyScoreColor(safetyScore);

                return (
                  <Card key={`incident-${incident.id}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-plum-500">
                        {incident.eventDate
                          ? new Date(incident.eventDate + "T00:00:00Z").toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })
                          : "Date not specified"}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                          🚨 Incident
                        </span>
                        {safetyScore > 0 && (
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${scoreColor}`}
                          >
                            Safety: {safetyScore}/100
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-charcoal">
                      <strong>Observation:</strong> {incident.observation}
                    </p>
                    {incident.interpretation && (
                      <p className="mt-2 text-[15px] leading-relaxed text-charcoal">
                        <strong>Interpretation:</strong> {incident.interpretation}
                      </p>
                    )}
                    {incident.impact && (
                      <p className="mt-2 text-[15px] leading-relaxed text-charcoal">
                        <strong>Impact:</strong> {incident.impact}
                      </p>
                    )}
                  </Card>
                );
              } else {
                // Render journal entry timeline item
                const entry = data as JournalEntry;
                return (
                  <Card key={entry.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-plum-500">
                        {new Date(entry.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                      <div className="flex items-center gap-2">
                        {/* Phase 3: Incident indicator */}
                        {incidents.some((inc) => inc.entryId === entry.id) && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                            Incident recorded
                          </span>
                        )}
                        {entry.relationshipTag && (
                          <span className="rounded-full bg-cream-dark px-2.5 py-1 text-xs text-charcoal-soft">
                            {entry.relationshipTag}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-charcoal">
                      {entry.text}
                    </p>
                    {entry.manualTags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {entry.manualTags.map((conceptId) => {
                          const concept = getConceptById(conceptId);
                          if (!concept) return null;
                          return (
                            <span
                              key={conceptId}
                              className="rounded-full bg-plum-100 px-3 py-1 text-xs font-medium text-plum-700"
                            >
                              {concept.name}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </Card>
                );
              }
            })}
          </div>
        </div>
      )}

      <h2 className="mb-3 text-sm font-medium tracking-wide text-plum-500 uppercase">
        Earlier
      </h2>
      <div className="relative">
        <div className="absolute top-2 bottom-2 left-[7px] w-px bg-plum-100" />
        <ul className="flex flex-col gap-5">
          {demoThreadEntries.map((entry) => (
            <li key={entry.id} className="relative pl-8">
              <span className="absolute top-2.5 left-0 h-3.5 w-3.5 rounded-full border-2 border-paper bg-plum-400 ring-2 ring-plum-100" />
              <Card>
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-plum-500">{entry.date}</p>
                  <span className="rounded-full bg-cream-dark px-2.5 py-1 text-xs text-charcoal-soft">
                    {entry.emotion}
                  </span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-charcoal">
                  {entry.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {entry.conceptIds.map((conceptId) => {
                    const concept = getConceptById(conceptId);
                    if (!concept) return null;
                    const color = getBranchColor(concept.branch);
                    return (
                      <span
                        key={conceptId}
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${color.bg} ${color.text}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} />
                        {concept.name}
                        {concept.confidence === "lower" && (
                          <span
                            title={concept.confidence_note ?? undefined}
                            className="ml-1 rounded-full bg-paper/70 px-1.5 py-0.5 text-[9px] font-medium"
                          >
                            not peer-reviewed
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-center text-sm text-charcoal-soft/70">
        This timeline is private and encrypted. Only you can see it.
      </p>
    </div>
  );
}
