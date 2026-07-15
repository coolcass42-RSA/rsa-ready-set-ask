"use client";

type Feeling =
  | "Frustrated"
  | "Confused"
  | "Overwhelmed"
  | "Okay"
  | "Accomplished";

type ReadyScreenProps = {
  onSelect: (feeling: Feeling) => void;
};

const FEELINGS: {
  label: Feeling;
  symbol: string;
  message: string;
}[] = [
  {
    label: "Frustrated",
    symbol: "●",
    message: "Something feels harder than it should.",
  },
  {
    label: "Confused",
    symbol: "?",
    message: "A piece of this is not making sense yet.",
  },
  {
    label: "Overwhelmed",
    symbol: "≈",
    message: "There is too much happening at once.",
  },
  {
    label: "Okay",
    symbol: "○",
    message: "I am doing alright, but I may still need support.",
  },
  {
    label: "Accomplished",
    symbol: "★",
    message: "Something went well, and I want to recognize it.",
  },
];

export default function ReadyScreen({
  onSelect,
}: ReadyScreenProps) {
  return (
   <main
  className="readyScreen"
  style={{
    display: "block",
    visibility: "visible",
    opacity: 1,
    minHeight: "100vh",
    background: "#111",
    color: "#fff",
    padding: "40px",
    position: "relative",
    zIndex: 9999,
  }}
>
      <section className="readyPanel">
        <div className="readyEyebrow readySequence readySequenceEyebrow">
          READY.
        </div>

        <div className="readyIntroduction">
          <p className="readyHello readySequence readySequenceHello">Hey.</p>

          <h1 className="readySequence readySequenceHeadline">
            Before we figure this out together,
            <span> how are you feeling right now?</span>
          </h1>

          <p className="readySupportText readySequence readySequenceSupport">
            There is no wrong answer. Choose what feels closest.
          </p>
        </div>

        <div
          className="feelingGrid"
          role="group"
          aria-label="Choose how you are feeling"
        >
          {FEELINGS.map((feeling) => (
            <button
              key={feeling.label}
              className={`feelingCard readySequenceCard feeling${feeling.label}`}
              type="button"
              onClick={() => onSelect(feeling.label)}
              aria-label={`I feel ${feeling.label}`}
            >
              <span className="feelingSymbol" aria-hidden="true">
                {feeling.symbol}
              </span>

              <span className="feelingCopy">
                <strong>{feeling.label}</strong>
                <small>{feeling.message}</small>
              </span>

              <span className="feelingArrow" aria-hidden="true">
                →
              </span>
            </button>
          ))}
        </div>

        <p className="readyFooter readySequence readySequenceFooter">
          Slow down. Choose your next brave step.
        </p>
      </section>
    </main>
  );
}
