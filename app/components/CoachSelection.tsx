"use client";

import { useState } from "react";

export type CoachId = "Ray" | "Jill" | "Marty" | "Katy";

export type CoachProfile = {
  id: CoachId;
  name: string;
  title: string;
  description: string;
  icon: string[];
  supportType: string;
  openingLines: [string, string, string];
  firstPrompt: string;
  tone: "grounded" | "warm" | "focused" | "confidence";
  destination: "another person" | "a trusted adult or counselor" | "a coach or team" | "a teacher";
};

export const COACHES: CoachProfile[] = [
  {
    id: "Ray",
    name: "Coach Ray",
    title: "Calm Conversation",
    description: "We’ll slow down together and figure this out.",
    supportType: "Difficult conversations",
    openingLines: [
      "Let’s slow everything down.",
      "Tell me what’s going on.",
      "We’ll figure it out together.",
    ],
    firstPrompt: "What’s going on, and what do you want the other person to understand?",
    tone: "grounded",
    destination: "another person",
    icon: [
      "M5.5 6.5h13a2 2 0 0 1 2 2v6.5a2 2 0 0 1-2 2H12l-4.5 3v-3h-2a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z",
      "M8 11h8M8 14h5",
    ],
  },
  {
    id: "Jill",
    name: "Coach Jill",
    title: "Emotional Support",
    description: "Whatever you’re feeling, we’ll take it one steady step at a time.",
    supportType: "Emotional support",
    openingLines: [
      "Take one slow breath.",
      "How are things feeling for you today?",
      "You’re not carrying this alone.",
    ],
    firstPrompt: "What are you feeling today, and what would help right now?",
    tone: "warm",
    destination: "a trusted adult or counselor",
    icon: [
      "M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z",
      "M8 12.5c1.2-2.8 2.5 2.8 4 0s2.8 2.8 4 0",
    ],
  },
  {
    id: "Marty",
    name: "Coach Marty",
    title: "Sports Mindset",
    description: "We’ll steady the pressure and focus on what comes next.",
    supportType: "Performance and teamwork",
    openingLines: [
      "Let’s focus on the next play.",
      "Tell me what’s going on.",
      "We’ll find your next move together.",
    ],
    firstPrompt: "What’s going on, and what would you like from your coach or team?",
    tone: "focused",
    destination: "a coach or team",
    icon: [
      "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
      "M12 3c-2.2 2.4-3.3 5.4-3.3 9s1.1 6.6 3.3 9M12 3c2.2 2.4 3.3 5.4 3.3 9s-1.1 6.6-3.3 9M3 12h18",
    ],
  },
  {
    id: "Katy",
    name: "Coach Katy",
    title: "Academic Confidence",
    description: "Let’s make this assignment make sense.",
    supportType: "Learning and classroom confidence",
    openingLines: [
      "Let’s make this make sense together.",
      "Where are you getting stuck?",
      "We’ll find the missing piece.",
    ],
    firstPrompt: "What are you working on, and which part feels unclear?",
    tone: "confidence",
    destination: "a teacher",
    icon: [
      "M4.5 5.5h5.2c1.2 0 2.3.6 2.3 1.8v12.2c0-1.2-1.1-1.8-2.3-1.8H4.5V5.5Z",
      "M19.5 5.5h-5.2c-1.2 0-2.3.6-2.3 1.8v12.2c0-1.2 1.1-1.8 2.3-1.8h5.2V5.5Z",
    ],
  },
];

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
        <h1 id="coach-selection-title">How would you like to be coached today?</h1>
        <p>
          Everyone needs something different. Choose the support that feels
          right today.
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
        <p>Choose the person whose support feels right for this moment.</p>
        <button type="button" onClick={onOpenSaved}>
          My Saved Questions
          {savedCount > 0 && <span aria-label={`${savedCount} saved`}>{savedCount}</span>}
        </button>
      </div>
    </section>
  );
}
