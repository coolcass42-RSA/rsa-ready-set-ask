"use client";

import { useEffect, useRef, useState } from "react";

export type CommunicationStyle =
  | "Direct"
  | "Confident"
  | "Reflective"
  | "Respectful"
  | "Honest";

export type AskDestination = {
  id: "teacher" | "counselor" | "coach" | "parent" | "principal";
  label: string;
  apiLabel: string;
  description: string;
  icon: "teacher" | "counselor" | "coach" | "parent" | "principal";
};

const DESTINATIONS: AskDestination[] = [
  {
    id: "teacher",
    label: "Teacher",
    apiLabel: "a teacher",
    description: "I have a question about class.",
    icon: "teacher",
  },
  {
    id: "counselor",
    label: "Counselor",
    apiLabel: "a counselor",
    description: "I need support.",
    icon: "counselor",
  },
  {
    id: "coach",
    label: "Coach",
    apiLabel: "a coach",
    description: "I need guidance.",
    icon: "coach",
  },
  {
    id: "parent",
    label: "Parent",
    apiLabel: "a parent",
    description: "I want to have an important conversation.",
    icon: "parent",
  },
  {
    id: "principal",
    label: "Principal",
    apiLabel: "a principal",
    description: "I have something important to discuss.",
    icon: "principal",
  },
];

const COMMUNICATION_STYLES: Array<{
  name: CommunicationStyle;
  description: string;
}> = [
  {
    name: "Direct",
    description: "Say it clearly and get to the point.",
  },
  {
    name: "Confident",
    description: "Speak with confidence while staying respectful.",
  },
  {
    name: "Reflective",
    description: "Explain how you’re feeling and why it matters.",
  },
  {
    name: "Respectful",
    description: "Keep the conversation calm and thoughtful.",
  },
  {
    name: "Honest",
    description: "Say exactly what you mean in your own words.",
  },
];

type AskPhase =
  | "who"
  | "who-exit"
  | "how"
  | "how-exit"
  | "builder"
  | "typing"
  | "result";

type GenerationStatus = "idle" | "generating" | "success" | "error";

type AskExperienceProps = {
  onGenerate: (
    style: CommunicationStyle,
    destination: AskDestination,
    detail: string,
    signal: AbortSignal
  ) => Promise<string>;
  onListen: (question: string) => void;
  onReady: (question: string) => void;
  onRestart: () => void;
};

function DestinationIcon({ icon }: { icon: AskDestination["icon"] }) {
  const paths: Record<AskDestination["icon"], string[]> = {
    teacher: [
      "M4 5.5h6.2c1 0 1.8.5 1.8 1.5v12c0-1-1-1.5-1.8-1.5H4v-12Z",
      "M20 5.5h-6.2c-1 0-1.8.5-1.8 1.5v12c0-1 1-1.5 1.8-1.5H20v-12Z",
    ],
    counselor: [
      "M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z",
      "M8 12.5c1.2-2.8 2.5 2.8 4 0s2.8 2.8 4 0",
    ],
    coach: [
      "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
      "M12 3c-2.2 2.4-3.3 5.4-3.3 9s1.1 6.6 3.3 9M12 3c2.2 2.4 3.3 5.4 3.3 9s-1.1 6.6-3.3 9M3 12h18",
    ],
    parent: [
      "M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM15.5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
      "M3.5 20c.4-4 2.1-6 5-6s4.6 2 5 6M12.5 20c.3-3.1 1.5-4.7 3.7-4.7 2.3 0 3.6 1.6 4 4.7",
    ],
    principal: [
      "M4 10h16M5.5 10v8M9.8 10v8M14.2 10v8M18.5 10v8M3 19h18",
      "M3.5 8 12 3l8.5 5H3.5Z",
    ],
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[icon].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

export default function AskExperience({
  onGenerate,
  onListen,
  onReady,
  onRestart,
}: AskExperienceProps) {
  const [phase, setPhase] = useState<AskPhase>("who");
  const [destination, setDestination] = useState<AskDestination | null>(null);
  const [style, setStyle] = useState<CommunicationStyle | null>(null);
  const [builderText, setBuilderText] = useState("");
  const [question, setQuestion] = useState("");
  const [typedQuestion, setTypedQuestion] = useState("");
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>("idle");
  const [generationError, setGenerationError] = useState("");
  const root = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const mounted = useRef(true);
  const generationRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      generationRequest.current?.abort();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);

  useEffect(() => {
    const shell = root.current?.closest(".askPageShell");
    if (shell) shell.scrollTop = 0;
  }, [phase]);

  useEffect(() => {
    if (phase !== "typing" || !question) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0;
    let typingTimer: number | undefined;

    function finishTyping() {
      typingTimer = window.setTimeout(() => {
        if (mounted.current) setPhase("result");
      }, 500);
    }

    if (reducedMotion) {
      setTypedQuestion(question);
      finishTyping();
      return () => window.clearTimeout(typingTimer);
    }

    function typeNextCharacter() {
      index += 1;
      setTypedQuestion(question.slice(0, index));

      if (index >= question.length) {
        finishTyping();
        return;
      }

      const character = question[index - 1];
      const delay = /[.!?]/.test(character)
        ? 300
        : /[,;:]/.test(character)
          ? 110
          : character === " "
            ? 18
            : 25 + (index % 4) * 4;

      typingTimer = window.setTimeout(typeNextCharacter, delay);
    }

    typingTimer = window.setTimeout(typeNextCharacter, 180);

    return () => window.clearTimeout(typingTimer);
  }, [phase, question]);

  function after(delay: number, action: () => void) {
    const timer = window.setTimeout(action, delay);
    timers.current.push(timer);
  }

  function chooseDestination(nextDestination: AskDestination) {
    if (phase !== "who") return;

    setDestination(nextDestination);
    setPhase("who-exit");
    after(520, () => setPhase("how"));
  }

  function chooseStyle(nextStyle: CommunicationStyle) {
    if (phase !== "how" || !destination) return;

    setStyle(nextStyle);
    setPhase("how-exit");
    after(420, () => setPhase("builder"));
  }

  async function buildQuestion() {
    if (
      phase !== "builder" ||
      generationStatus === "generating" ||
      generationRequest.current ||
      !destination ||
      !style ||
      !builderText.trim()
    ) return;

    const controller = new AbortController();
    generationRequest.current = controller;
    setGenerationError("");
    setGenerationStatus("generating");

    try {
      const generatedQuestion = await onGenerate(
        style,
        destination,
        builderText.trim(),
        controller.signal
      );

      if (!mounted.current || controller.signal.aborted) return;

      const nextQuestion = generatedQuestion.trim();
      if (!nextQuestion) throw new Error("The generated question was empty.");

      setQuestion(nextQuestion);
      setTypedQuestion("");
      setGenerationStatus("success");
      setPhase("typing");
    } catch {
      if (!mounted.current || controller.signal.aborted) return;

      setGenerationStatus("error");
      setGenerationError(
        "I couldn’t find your words just yet. Your thoughts are still here—please try again."
      );
    } finally {
      if (generationRequest.current === controller) {
        generationRequest.current = null;
      }
    }
  }

  function updateBuilderText(value: string) {
    setBuilderText(value.slice(0, 400));

    if (generationStatus === "error") {
      setGenerationStatus("idle");
      setGenerationError("");
    }
  }

  function changeDestination() {
    setDestination(null);
    setStyle(null);
    setBuilderText("");
    setQuestion("");
    setTypedQuestion("");
    setGenerationStatus("idle");
    setGenerationError("");
    setPhase("who");
  }

  function changeStyle() {
    setStyle(null);
    setQuestion("");
    setTypedQuestion("");
    setGenerationStatus("idle");
    setGenerationError("");
    setPhase("how");
  }

  const isWhoPhase = phase === "who" || phase === "who-exit";
  const isHowPhase = phase === "how" || phase === "how-exit";
  const isBuilderPhase = phase === "builder";
  const isGenerating = generationStatus === "generating";
  const styleArticle = style === "Honest" ? "an" : "a";

  return (
    <section
      ref={root}
      className={`askExperience askPhase-${phase}`}
      aria-live={phase === "result" ? "polite" : "off"}
    >
      {isWhoPhase && (
        <div className="askStage askWhoStage">
          <header className="askConversationHeader">
            <p className="askEyebrow">ASK.</p>
            <h1>Who are you getting ready to talk to?</h1>
            <p>Choose the person you’re preparing to speak with.</p>
          </header>

          <div className="askDestinationGrid" aria-label="Conversation destination">
            {DESTINATIONS.map((option, index) => {
              const isSelected = destination?.id === option.id;

              return (
                <button
                  key={option.id}
                  className={`askDestinationCard${
                    isSelected ? " askDestinationCardSelected" : ""
                  }`}
                  style={{ animationDelay: `${150 + index * 75}ms` }}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseDestination(option)}
                >
                  <span className="askDestinationIcon">
                    <DestinationIcon icon={option.icon} />
                  </span>
                  <span className="askDestinationCopy">
                    <strong>{option.label}</strong>
                    <span>“{option.description}”</span>
                  </span>
                  <span className="askCardArrow" aria-hidden="true">→</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isHowPhase && destination && (
        <div className="askStage askHowStage">
          <button
            className="askChosenDestination"
            type="button"
            onClick={changeDestination}
            aria-label={`Change destination from ${destination.label}`}
          >
            <span className="askDestinationIcon">
              <DestinationIcon icon={destination.icon} />
            </span>
            <span>
              <small>Talking to</small>
              <strong>{destination.label}</strong>
            </span>
            <span>Change</span>
          </button>

          <header className="askConversationHeader askHowHeader">
            <p className="askEyebrow">HOW?</p>
            <h1>How do you want to sound?</h1>
            <p>Choose the version that feels most like you.</p>
          </header>

          <div className="askStyleGrid" aria-label="Communication style">
            {COMMUNICATION_STYLES.map((option, index) => {
              const isSelected = style === option.name;

              return (
                <button
                  key={option.name}
                  className={`askStyleCard${isSelected ? " askStyleCardSelected" : ""}`}
                  style={{ animationDelay: `${140 + index * 70}ms` }}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseStyle(option.name)}
                >
                  <span className="askStyleCopy">
                    <strong>{option.name}</strong>
                    <span>{option.description}</span>
                  </span>
                  <span className="askCardArrow" aria-hidden="true">→</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isBuilderPhase && destination && style && (
        <div className="askStage askBuilderStage">
          <div className="askCoachPresence">
            <span className="askCoachMark" aria-hidden="true">R</span>
            <span>
              <strong>Coach Ray</strong>
              <small>Calm Conversation</small>
            </span>
          </div>

          <header className="askBuilderHeader">
            <p className="askEyebrow">QUESTION BUILDER</p>
            <h1>Tell me what’s going on.</h1>
            <p>Start wherever you are. Your words don’t have to be perfect.</p>
          </header>

          <div className="askBuilderInput">
            <label htmlFor="ask-builder-text">What’s on your mind?</label>
            <textarea
              id="ask-builder-text"
              value={builderText}
              onChange={(event) => updateBuilderText(event.target.value)}
              rows={7}
              maxLength={400}
              disabled={isGenerating}
              placeholder="Type whatever is on your mind..."
            />
            <span>{builderText.length}/400</span>
          </div>

          <button
            className={`askBuildAction${isGenerating ? " askBuildActionLoading" : ""}`}
            type="button"
            disabled={!builderText.trim() || isGenerating}
            onClick={buildQuestion}
            aria-busy={isGenerating}
          >
            <span>{isGenerating ? "Finding your words…" : "Help Me Say It"}</span>
            {isGenerating ? (
              <span className="askBuildSpinner" aria-hidden="true" />
            ) : (
              <span className="askBuildArrow" aria-hidden="true">→</span>
            )}
          </button>

          {generationError && (
            <p className="askBuildError" role="alert">
              {generationError}
            </p>
          )}

          {!isGenerating && (
            <button className="askRestart" type="button" onClick={onRestart}>
              Start this journey over
            </button>
          )}
        </div>
      )}

      {(phase === "typing" || phase === "result") && destination && style && question && (
        <div className="askStage askResultStage">
          <header className="askResultHeader">
            <p className="askEyebrow">YOUR WORDS.</p>
            <h1>Here’s a way to begin.</h1>
            <p>
              For your {destination.label.toLowerCase()}, in {styleArticle} {style.toLowerCase()} voice.
            </p>
          </header>

          <blockquote className="askQuestionCard" aria-label={question}>
            <span aria-hidden="true">
              “{phase === "typing" ? typedQuestion : question}
              {phase === "typing" && <span className="askTypingCursor" />}
              {phase === "result" && "”"}
            </span>
          </blockquote>

          {phase === "result" && (
            <>
              <button className="askReadyAction" type="button" onClick={() => onReady(question)}>
                <span>I’m Ready to Say This</span>
                <span aria-hidden="true">→</span>
              </button>

              <div className="askPracticeGrid">
                <div className="askPracticeCard askPracticeQuiet">
                  <span aria-hidden="true">○</span>
                  <strong>Quiet practice</strong>
                  <p>Read it silently or whisper it once to yourself.</p>
                </div>
                <button className="askPracticeCard" type="button" onClick={() => onListen(question)}>
                  <span aria-hidden="true">◖</span>
                  <strong>Listen first</strong>
                  <p>Hear the words once, then make them your own.</p>
                </button>
                <button className="askPracticeCard" type="button" onClick={() => onListen(question)}>
                  <span aria-hidden="true">◇</span>
                  <strong>Practice aloud</strong>
                  <p>Say it once before you begin the conversation.</p>
                </button>
              </div>

              <div className="askSecondaryActions">
                <button type="button" onClick={changeStyle}>Try another style</button>
                <span aria-hidden="true">•</span>
                <button type="button" onClick={onRestart}>Start this journey over</button>
              </div>
            </>
          )}
        </div>
      )}

      {(phase === "who" || phase === "how") && (
        <button className="askRestart" type="button" onClick={onRestart}>
          Start this journey over
        </button>
      )}
    </section>
  );
}
