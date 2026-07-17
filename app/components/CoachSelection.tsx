"use client";

import { useState } from "react";
import { COACHES, type CoachId } from "../lib/coaches";

export { COACHES } from "../lib/coaches";
export type { CoachId, CoachProfile } from "../lib/coaches";

type CoachSelectionProps = {
  onSelect: (coach: CoachId) => void;
  onOpenSaved: () => void;
  savedCount: number;
};

export default function CoachSelection({
  onSelect,
  onOpenSaved,
  savedCount,
}: CoachSelectionProps) {
  const [selectedCoach, setSelectedCoach] = useState<CoachId | null>(null);

  function selectCoach(coach: CoachId) {
    if (selectedCoach) return;

    setSelectedCoach(coach);
    window.setTimeout(() => onSelect(coach), 320);
  }

  return (
    <section className="coachSelection" aria-labelledby="coach-selection-title">
      <header className="coachSelectionHeader">
        <p className="coachSelectionEyebrow">YOUR RSA COACH</p>
        <h1 id="coach-selection-title">Who can coach you today?</h1>
        <p>
          Choose the person whose way of listening feels right for this moment.
        </p>
      </header>

      <div className="coachGrid">
        {COACHES.map((coach, index) => {
          const isSelected = selectedCoach === coach.id;

          return (
            <button
              key={coach.id}
              className={`coachCard${isSelected ? " coachCardSelected" : ""}`}
              type="button"
              onClick={() => selectCoach(coach.id)}
              aria-pressed={isSelected}
              disabled={selectedCoach !== null}
              style={{ animationDelay: `${180 + index * 100}ms` }}
            >
              <span className="coachIcon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  {coach.icon.map((path) => (
                    <path key={path} d={path} />
                  ))}
                </svg>
              </span>

              <span className="coachCardCopy">
                <span className="coachName">{coach.name}</span>
                <span className="coachTitle">{coach.title}</span>
                <span className="coachDescription">“{coach.description}”</span>
              </span>

              <span className="coachArrow" aria-hidden="true">→</span>
            </button>
          );
        })}
      </div>

      <div className="coachSelectionFooter">
        <p>Choose the person you want beside you today.</p>
        <button type="button" onClick={onOpenSaved}>
          My Saved Questions
          {savedCount > 0 && <span aria-label={`${savedCount} saved`}>{savedCount}</span>}
        </button>
      </div>
    </section>
  );
}
